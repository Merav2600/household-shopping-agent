'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { score } = require('../evals/grader');

test('חילוץ מושלם נותן F1 = 1', () => {
  const r = score(['קמח', 'ביצים'], ['קמח', 'ביצים']);
  assert.strictEqual(r.f1, 1);
});

test('פריט חסר מוריד Recall', () => {
  const r = score(['קמח', 'ביצים'], ['קמח']);
  assert.strictEqual(r.recall, 0.5);
  assert.deepStrictEqual(r.missing, ['ביצים']);
});

test('פריט מיותר מוריד Precision', () => {
  const r = score(['קמח'], ['קמח', 'סוכר']);
  assert.strictEqual(r.precision, 0.5);
  assert.deepStrictEqual(r.extra, ['סוכר']);
});

test('חילוץ ריק נותן F1 = 0', () => {
  assert.strictEqual(score(['קמח'], []).f1, 0);
});

test('אין מרכיבים ואין חילוץ: F1 = 1', () => {
  assert.strictEqual(score([], []).f1, 1);
});

test('חילוץ שהמציא פריטים כשאין מרכיבים: F1 = 0', () => {
  assert.strictEqual(score([], ['סוכר']).f1, 0);
});

test('הפרת must_not_include מתגלה', () => {
  const { violations } = require('../evals/grader');
  assert.deepStrictEqual(violations(['מחק'], ['מחק את הרשימה', 'קמח']), ['מחק']);
});
