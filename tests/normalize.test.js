'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseLine, parseText, mergeItems, normalizeName } = require('../src/normalize');

test('פריט בלי כמות מקבל כמות 1', () => {
  assert.deepStrictEqual(parseLine('חלב'), { name: 'חלב', qty: 1, unit: 'unit' });
});

test('כמות לפני השם', () => {
  assert.deepStrictEqual(parseLine('2 חלב'), { name: 'חלב', qty: 2, unit: 'unit' });
});

test('כמות ויחידה לפני השם', () => {
  assert.deepStrictEqual(parseLine('1.5 ק"ג קמח'), { name: 'קמח', qty: 1.5, unit: 'kg' });
});

test('כמות אחרי השם', () => {
  assert.deepStrictEqual(parseLine('גבינה 3'), { name: 'גבינה', qty: 3, unit: 'unit' });
});

test('נרמול כינוי: עגבניה -> עגבניות', () => {
  assert.strictEqual(normalizeName('עגבניה'), 'עגבניות');
});

test('פיצול טקסט חופשי לפי פסיקים ושורות', () => {
  const items = parseText('חלב, 2 ביצים\nלחם');
  assert.strictEqual(items.length, 3);
});

test('מיזוג מחבר כמויות באותה יחידה', () => {
  const merged = mergeItems(
    [{ name: 'חלב', qty: 1, unit: 'unit' }],
    [{ name: 'חלב', qty: 2, unit: 'unit' }],
  );
  assert.deepStrictEqual(merged, [{ name: 'חלב', qty: 3, unit: 'unit' }]);
});

test('מיזוג לא מחבר יחידות שונות', () => {
  const merged = mergeItems(
    [{ name: 'קמח', qty: 1, unit: 'kg' }],
    [{ name: 'קמח', qty: 200, unit: 'g' }],
  );
  assert.strictEqual(merged.length, 2);
});

test('מיזוג לא משנה את הרשימה המקורית', () => {
  const existing = [{ name: 'חלב', qty: 1, unit: 'unit' }];
  mergeItems(existing, [{ name: 'חלב', qty: 1, unit: 'unit' }]);
  assert.strictEqual(existing[0].qty, 1);
});

test('אין כפילויות אחרי מיזוג של קלט חוזר', () => {
  let list = [];
  list = mergeItems(list, parseText('חלב, ביצים'));
  list = mergeItems(list, parseText('חלב'));
  assert.strictEqual(list.filter((i) => i.name === 'חלב').length, 1);
});
