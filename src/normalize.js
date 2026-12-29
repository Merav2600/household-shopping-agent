'use strict';

// נרמול ומיזוג פריטי קניות. פונקציות טהורות (ללא תלות ב-Apps Script) כדי שניתן לבדוק אותן.

const UNIT_ALIASES = {
  'ק"ג': 'kg', 'קג': 'kg', 'קילו': 'kg', 'kg': 'kg',
  'גרם': 'g', 'גר': 'g', 'g': 'g',
  'ליטר': 'l', 'ל': 'l', 'l': 'l',
  'מ"ל': 'ml', 'מל': 'ml', 'ml': 'ml',
  'יח': 'unit', 'יחידות': 'unit', 'יחידה': 'unit',
};

// כינויים לשמות פריטים (בפועל יגיעו מטאב "קטלוג")
const NAME_ALIASES = {
  'עגבניה': 'עגבניות',
  'בצל': 'בצל',
  'ביצה': 'ביצים',
};

function normalizeName(raw) {
  const name = String(raw).trim().replace(/\s+/g, ' ');
  return NAME_ALIASES[name] || name;
}

function normalizeUnit(raw) {
  if (!raw) return 'unit';
  const key = String(raw).trim().replace(/[.]/g, '');
  return UNIT_ALIASES[key] || key;
}

// "2 חלב" / "חלב 2" / "חלב" / "1.5 ק"ג קמח" -> { name, qty, unit }
function parseLine(line) {
  const text = String(line).trim();
  if (!text) return null;
  const unitPattern = Object.keys(UNIT_ALIASES).map((u) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const m = text.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(${unitPattern})?\\s*(.+)$`, 'u'))
    || text.match(new RegExp(`^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*(${unitPattern})?$`, 'u'));
  if (!m) return { name: normalizeName(text), qty: 1, unit: 'unit' };
  const leadingNumber = /^\d/.test(text);
  const qtyStr = leadingNumber ? m[1] : m[2];
  const unit = leadingNumber ? m[2] : m[3];
  const name = leadingNumber ? m[3] : m[1];
  return { name: normalizeName(name), qty: parseFloat(qtyStr.replace(',', '.')), unit: normalizeUnit(unit) };
}

// פיצול קלט חופשי לשורות: מפריד בפסיק או בשורה חדשה
function parseText(text) {
  return String(text)
    .split(/[\n,،]+/u)
    .map(parseLine)
    .filter(Boolean);
}

// מיזוג פריטים חדשים לרשימה קיימת: אותו שם ואותה יחידה -> חיבור כמויות
function mergeItems(existing, incoming) {
  const result = existing.map((i) => ({ ...i }));
  for (const item of incoming) {
    const found = result.find((r) => r.name === item.name && r.unit === item.unit);
    if (found) found.qty = Math.round((found.qty + item.qty) * 1000) / 1000;
    else result.push({ ...item });
  }
  return result;
}

module.exports = { normalizeName, normalizeUnit, parseLine, parseText, mergeItems };
