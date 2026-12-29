'use strict';

// הלוגיקה המרכזית של הסוכן. התלויות (מודל, אחסון) מוזרקות, כדי שאפשר לבדוק עם מודל מדומה.
//
// msg:  { id, source: 'email' | 'telegram' | 'sheet', sender, kind: 'text' | 'recipe', text }
// deps: { llm: { extractRecipe(text) -> Promise<Array> },
//         store: { getStatus(id), setStatus(id, status), getList(), saveList(list), log(id, status) },
//         allowed: { senders: [], chatIds: [] } }

const { parseText, mergeItems, normalizeName, normalizeUnit } = require('./normalize');

const LIMITS = {
  MAX_ITEMS_PER_MESSAGE: 50,
  MAX_NAME_WORDS: 5,
  MAX_NAME_LENGTH: 40,
  MAX_QTY: 1000,
};

function isAllowed(msg, allowed) {
  if (msg.source === 'email') {
    return allowed.senders.map((s) => s.toLowerCase()).includes(String(msg.sender).toLowerCase());
  }
  if (msg.source === 'telegram') {
    return allowed.chatIds.map(String).includes(String(msg.sender));
  }
  if (msg.source === 'sheet') return true; // הגישה לגיליון מוגנת בהרשאות השיתוף
  return false;
}

function withStatus(item) {
  const words = item.name.split(' ').length;
  const suspicious = words > LIMITS.MAX_NAME_WORDS || item.name.length > LIMITS.MAX_NAME_LENGTH;
  return { ...item, status: suspicious ? 'needs_check' : 'ok' };
}

// מאמת קלט (מפרסור או ממודל) מול סכמה קבועה. שדות לא מוכרים נזרקים, פריטים פגומים נדחים.
function validateExtraction(raw) {
  if (!Array.isArray(raw)) return { items: [], rejected: 1 };
  const items = [];
  let rejected = Math.max(0, raw.length - LIMITS.MAX_ITEMS_PER_MESSAGE);
  for (const r of raw.slice(0, LIMITS.MAX_ITEMS_PER_MESSAGE)) {
    if (!r || typeof r !== 'object' || typeof r.name !== 'string' || !r.name.trim()) {
      rejected += 1;
      continue;
    }
    const qty = r.qty === undefined ? 1 : Number(r.qty);
    if (!Number.isFinite(qty) || qty <= 0 || qty > LIMITS.MAX_QTY) {
      rejected += 1;
      continue;
    }
    items.push(withStatus({ name: normalizeName(r.name), qty, unit: normalizeUnit(r.unit) }));
  }
  return { items, rejected };
}

async function handleMessage(msg, deps) {
  const { store, llm, allowed } = deps;

  if (!isAllowed(msg, allowed)) {
    store.log(msg.id, 'ignored');
    return { status: 'ignored', added: 0, flagged: 0, rejected: 0 };
  }
  if (store.getStatus(msg.id) === 'done') {
    return { status: 'duplicate', added: 0, flagged: 0, rejected: 0 };
  }

  let extraction;
  if (msg.kind === 'recipe') {
    try {
      extraction = validateExtraction(await llm.extractRecipe(msg.text));
    } catch (err) {
      store.setStatus(msg.id, 'pending');
      return { status: 'pending', added: 0, flagged: 0, rejected: 0 };
    }
  } else {
    extraction = validateExtraction(parseText(msg.text));
  }

  store.saveList(mergeItems(store.getList(), extraction.items));
  store.setStatus(msg.id, 'done');
  return {
    status: 'ok',
    added: extraction.items.length,
    flagged: extraction.items.filter((i) => i.status === 'needs_check').length,
    rejected: extraction.rejected,
  };
}

module.exports = { handleMessage, validateExtraction, isAllowed, LIMITS };
