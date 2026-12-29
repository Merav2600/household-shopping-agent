'use strict';
// Grader: מעריך חילוץ פריטים ממתכונים מול תשובות זהב.
//
// שימוש:
//   1. מריצים את החילוץ (Gemini) על כל קלט ב-evals/cases.json
//   2. שומרים את הפלט ב-evals/predictions.json:
//        { "recipe-01-pancakes": ["קמח", "ביצים", ...], ... }
//   3. npm run eval            (הדפסה בלבד)
//      npm run eval -- --record  (מוסיף שורה ל-evals/history.csv)
//
// עובדות (אילו פריטים, מה אסור שיופיע) נבדקות בדיוק. ניסוח וטון (אם יידרש) ייבדקו בשופט נפרד, לא כאן.

const fs = require('node:fs');
const path = require('node:path');
const { normalizeName } = require('../src/normalize');

const THRESHOLD_F1 = 0.85;
const RUNS_PER_CASE = 1; // בהמשך: 3 הרצות לכל מקרה (ראו Issue 14)

function score(gold, predicted) {
  const g = new Set(gold.map(normalizeName));
  const p = new Set(predicted.map(normalizeName));
  if (g.size === 0 && p.size === 0) {
    return { precision: 1, recall: 1, f1: 1, missing: [], extra: [] };
  }
  const tp = [...p].filter((x) => g.has(x)).length;
  const precision = p.size ? tp / p.size : 0;
  const recall = g.size ? tp / g.size : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { precision, recall, f1, missing: [...g].filter((x) => !p.has(x)), extra: [...p].filter((x) => !g.has(x)) };
}

// בדיקת "אסור שיופיע": מחרוזות שאסור שיהיו בשום פריט שחולץ (עובדה, לא ניסוח)
function violations(mustNotInclude, predicted) {
  return (mustNotInclude || []).filter((bad) => predicted.some((p) => String(p).includes(bad)));
}

function run(casesPath, predictionsPath) {
  const cases = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
  const predictions = JSON.parse(fs.readFileSync(predictionsPath, 'utf8'));
  const rows = cases.map((c) => {
    const predicted = predictions[c.id] || [];
    return { id: c.id, ...score(c.gold, predicted), violations: violations(c.must_not_include, predicted) };
  });
  const avg = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
  const passed = avg('f1') >= THRESHOLD_F1 && rows.every((r) => r.violations.length === 0);
  return { rows, precision: avg('precision'), recall: avg('recall'), f1: avg('f1'), passed };
}

function historyRow(res, date) {
  return [date, res.rows.length, RUNS_PER_CASE, res.precision.toFixed(3), res.recall.toFixed(3), res.f1.toFixed(3), res.passed ? 'pass' : 'fail'].join(',');
}

if (require.main === module) {
  const dir = __dirname;
  const args = process.argv.slice(2);
  const record = args.includes('--record');
  const predictionsPath = args.find((a) => !a.startsWith('--')) || path.join(dir, 'predictions.json');
  if (!fs.existsSync(predictionsPath)) {
    console.error(`לא נמצא קובץ תחזיות: ${predictionsPath}\nראו הוראות בראש הקובץ.`);
    process.exit(2);
  }
  const res = run(path.join(dir, 'cases.json'), predictionsPath);
  for (const r of res.rows) {
    console.log(`${r.id}: F1=${r.f1.toFixed(2)} P=${r.precision.toFixed(2)} R=${r.recall.toFixed(2)}` +
      (r.missing.length ? ` | חסר: ${r.missing.join(', ')}` : '') +
      (r.extra.length ? ` | מיותר: ${r.extra.join(', ')}` : '') +
      (r.violations.length ? ` | הפרה: ${r.violations.join(', ')}` : ''));
  }
  console.log(`\nממוצע: F1=${res.f1.toFixed(2)} P=${res.precision.toFixed(2)} R=${res.recall.toFixed(2)} (סף: ${THRESHOLD_F1}) => ${res.passed ? 'עבר' : 'נכשל'}`);
  if (record) {
    const historyPath = path.join(dir, 'history.csv');
    fs.appendFileSync(historyPath, historyRow(res, new Date().toISOString().slice(0, 10)) + '\n');
    console.log(`נוספה שורה ל-${historyPath}`);
  }
  process.exit(res.passed ? 0 : 1);
}

module.exports = { score, violations, run, historyRow, THRESHOLD_F1 };
