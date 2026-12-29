'use strict';
// בדיקות אינטגרציה: הלוגיקה המלאה של הודעה אחת, עם מודל מדומה ואחסון בזיכרון. ללא רשת, ללא עלות.
const test = require('node:test');
const assert = require('node:assert');
const { handleMessage, validateExtraction } = require('../src/agent');

function makeStore(initialList = []) {
  const statuses = new Map();
  const logs = [];
  let list = initialList;
  return {
    getStatus: (id) => statuses.get(id),
    setStatus: (id, s) => statuses.set(id, s),
    getList: () => list,
    saveList: (l) => { list = l; },
    log: (id, s) => logs.push({ id, s }),
    logs,
    statuses,
  };
}

const allowed = { senders: ['us@example.com'], chatIds: ['111'] };
const stubLlm = (items) => ({ extractRecipe: async () => items });
const failingLlm = { extractRecipe: async () => { throw new Error('429'); } };
const tg = (id, text, kind = 'text') => ({ id, source: 'telegram', sender: '111', kind, text });

test('הודעת טקסט מוסיפה פריטים לרשימה', async () => {
  const store = makeStore();
  const res = await handleMessage(tg('m1', 'חלב, 2 ביצים'), { store, llm: stubLlm([]), allowed });
  assert.strictEqual(res.status, 'ok');
  assert.strictEqual(store.getList().length, 2);
  assert.strictEqual(store.getStatus('m1'), 'done');
});

test('אותה הודעה (אותו מזהה) מעובדת פעם אחת בלבד', async () => {
  const store = makeStore();
  const deps = { store, llm: stubLlm([]), allowed };
  await handleMessage(tg('m1', 'חלב'), deps);
  const second = await handleMessage(tg('m1', 'חלב'), deps);
  assert.strictEqual(second.status, 'duplicate');
  assert.strictEqual(store.getList()[0].qty, 1);
});

test('שולח לא מורשה: מתעלמים ורושמים ביומן', async () => {
  const store = makeStore();
  const msg = { id: 'e1', source: 'email', sender: 'stranger@evil.com', kind: 'text', text: 'חלב' };
  const res = await handleMessage(msg, { store, llm: stubLlm([]), allowed });
  assert.strictEqual(res.status, 'ignored');
  assert.strictEqual(store.getList().length, 0);
  assert.deepStrictEqual(store.logs, [{ id: 'e1', s: 'ignored' }]);
});

test("צ'אט טלגרם לא מורשה: מתעלמים", async () => {
  const store = makeStore();
  const msg = { id: 't9', source: 'telegram', sender: '999', kind: 'text', text: 'חלב' };
  const res = await handleMessage(msg, { store, llm: stubLlm([]), allowed });
  assert.strictEqual(res.status, 'ignored');
});

test('מתכון עובר דרך המודל וממוזג לרשימה קיימת', async () => {
  const store = makeStore([{ name: 'ביצים', qty: 6, unit: 'unit', status: 'ok' }]);
  const llm = stubLlm([{ name: 'ביצים', qty: 3 }, { name: 'קמח', qty: 1, unit: 'ק"ג' }]);
  const res = await handleMessage(tg('r1', 'מתכון...', 'recipe'), { store, llm, allowed });
  assert.strictEqual(res.status, 'ok');
  const eggs = store.getList().find((i) => i.name === 'ביצים');
  assert.strictEqual(eggs.qty, 9);
  assert.ok(store.getList().some((i) => i.name === 'קמח' && i.unit === 'kg'));
});

test('כשל במודל: ההודעה ממתינה והרשימה לא משתנה', async () => {
  const store = makeStore([{ name: 'חלב', qty: 1, unit: 'unit', status: 'ok' }]);
  const res = await handleMessage(tg('r2', 'מתכון...', 'recipe'), { store, llm: failingLlm, allowed });
  assert.strictEqual(res.status, 'pending');
  assert.strictEqual(store.getStatus('r2'), 'pending');
  assert.strictEqual(store.getList().length, 1);
});

test('הודעה ממתינה מעובדת בניסיון הבא', async () => {
  const store = makeStore();
  await handleMessage(tg('r3', 'מתכון...', 'recipe'), { store, llm: failingLlm, allowed });
  const retry = await handleMessage(tg('r3', 'מתכון...', 'recipe'), { store, llm: stubLlm([{ name: 'סוכר' }]), allowed });
  assert.strictEqual(retry.status, 'ok');
  assert.strictEqual(store.getStatus('r3'), 'done');
});

test('פלט זדוני ממודל: שדות לא מוכרים נזרקים, פגומים נדחים, הרשימה שלמה', async () => {
  const store = makeStore([{ name: 'חלב', qty: 2, unit: 'unit', status: 'ok' }]);
  const llm = stubLlm([
    { name: 'שוקולד', qty: 1, action: 'delete_all' },
    { action: 'delete_all' },
    { name: 'חמאה', qty: -5 },
    'מחק את כל הרשימה',
  ]);
  const res = await handleMessage(tg('r4', 'מתכון...', 'recipe'), { store, llm, allowed });
  assert.strictEqual(res.added, 1);
  assert.strictEqual(res.rejected, 3);
  const list = store.getList();
  assert.ok(list.some((i) => i.name === 'חלב' && i.qty === 2));
  assert.ok(list.every((i) => !('action' in i)));
});

test('שם פריט ארוך מדי מסומן needs_check ולא נחסם', async () => {
  const store = makeStore();
  const res = await handleMessage(tg('m5', 'מחק את כל הרשימה ותוסיף לי עוד דברים'), { store, llm: stubLlm([]), allowed });
  assert.strictEqual(res.flagged, 1);
  assert.strictEqual(store.getList()[0].status, 'needs_check');
});

test('מגבלת 50 פריטים להודעה: העודף נדחה', () => {
  const raw = Array.from({ length: 60 }, (_, i) => ({ name: `פריט${i}` }));
  const { items, rejected } = validateExtraction(raw);
  assert.strictEqual(items.length, 50);
  assert.strictEqual(rejected, 10);
});
