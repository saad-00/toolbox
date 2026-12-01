// State model: categories and transactions. Amounts are integer halalas.
// Deletes are soft (deleted: true + updatedAt), so «تراجع» can bring a record back. Clock is overridable for tests.
import { periodOf, monthStartOf } from './months.js';

let clock = Date.now;
export function setClock(fn) { clock = fn || Date.now; }
export function now() { return clock(); }

// Highest state format this app version understands (state.v).
export const STATE_VERSION = 1;

export function uid() { return crypto.randomUUID(); }

// The nine starter categories offered on first run (locale keys).
export const DEFAULT_CAT_KEYS = ['cat.housing', 'cat.bills', 'cat.mobileNet', 'cat.food', 'cat.transport',
  'cat.subscriptions', 'cat.emergency', 'cat.savings', 'cat.allowance'];

// Starter categories get a fixed id (= nameKey), a fixed order (position in DEFAULT_CAT_KEYS)
// and updatedAt 0, so the same starter created on two devices is one record when merged, and
// any real rename/delete made anywhere wins over an untouched starter.
export function createState(defaultCatKeys = []) {
  return {
    v: STATE_VERSION,
    cats: defaultCatKeys.map((nameKey, i) => {
      const k = DEFAULT_CAT_KEYS.indexOf(nameKey);
      return { id: nameKey, name: null, nameKey, order: k >= 0 ? k + 1 : i + 1, deleted: false, updatedAt: 0 };
    }),
    months: {},
    tx: [],
    plans: [],
  };
}

export function getCategory(state, catId) {
  return state.cats.find((c) => c.id === catId);
}

export function liveCats(state) {
  return state.cats.filter((c) => !c.deleted).sort((a, b) => a.order - b.order);
}

function cleanName(name) {
  const n = String(name ?? '').trim();
  if (!n) throw new Error('invalid-name');
  return n;
}

export function addCategory(state, name) {
  const n = cleanName(name);
  const id = uid();
  const order = state.cats.reduce((m, c) => Math.max(m, c.order), 0) + 1;
  state.cats.push({ id, name: n, nameKey: null, order, deleted: false, updatedAt: now() });
  return id;
}

export function renameCategory(state, catId, name) {
  const n = cleanName(name);
  const c = getCategory(state, catId);
  if (!c) throw new Error('category-not-found');
  c.name = n;
  c.nameKey = null;
  c.updatedAt = now();
}

export function deleteCategory(state, catId) {
  const c = getCategory(state, catId);
  if (!c) throw new Error('category-not-found');
  if (state.tx.some((x) => x.catId === catId && !x.deleted)) throw new Error('category-has-tx');
  // A fixed expense on it would stay listed without a name and never be logged again.
  if ((state.fixed || []).some((f) => f.catId === catId && !f.deleted)) throw new Error('category-has-fixed');
  c.deleted = true;
  c.updatedAt = now();
}

// Category colours (a fixed set; the hex values live in core/theme.css as --c-<id>).
export const CAT_COLORS = ['green', 'yellow', 'cyan', 'orange', 'blue', 'violet', 'red', 'pink'];

export function setCategoryColor(state, catId, color) {
  if (color !== null && !CAT_COLORS.includes(color)) throw new Error('invalid-color');
  const c = getCategory(state, catId);
  if (!c) throw new Error('category-not-found');
  c.color = color;
  c.updatedAt = now();
}

// «اقترح توزيعاً» for a new account: a starting share of the income for each starter category, in whole
// riyals; 10 % is left unplaced. Custom categories get no guess.
const SPLIT = { 'cat.housing': 30, 'cat.bills': 8, 'cat.mobileNet': 2, 'cat.food': 15, 'cat.transport': 8, 'cat.subscriptions': 2, 'cat.emergency': 5, 'cat.savings': 10, 'cat.allowance': 10 };
export function suggestSplit(state, income) {
  const out = {};
  if (!(income > 0)) return out;
  for (const c of liveCats(state)) if (SPLIT[c.nameKey]) out[c.id] = Math.floor((income * SPLIT[c.nameKey]) / 100 / 100) * 100;
  return out;
}

export function catLabel(cat, t) {
  return cat.name ?? t(cat.nameKey);
}

export function addTx(state, { catId, amount, date, note }) {
  const cat = getCategory(state, catId);
  if (!cat || cat.deleted || !Number.isSafeInteger(amount) || amount <= 0
    || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('invalid-tx');
  const id = uid();
  state.tx.push({
    id, month: periodOf(date, monthStartOf(state)), catId, amount, date, note: note ?? '', deleted: false, updatedAt: now(),
  });
  return id;
}

export function deleteTx(state, txId) {
  const x = state.tx.find((t) => t.id === txId);
  if (!x) throw new Error('tx-not-found');
  x.deleted = true;
  x.updatedAt = now();
}

// «تراجع» after a delete: the record comes back with a newer stamp, so it also wins on other devices.
export function restoreRecord(list, id) {
  const r = (list || []).find((x) => x.id === id);
  if (!r) throw new Error('not-found');
  r.deleted = false;
  r.updatedAt = now();
  return r;
}

// Categories for the log sheet, most used first: how many hand-logged spendings each had in the last
// `days` days up to `today` (fixed expenses log themselves, so they do not count). Ties keep the
// user's own order, so a new account sees its categories as it made them.
export function catsByUse(state, today, days = 60) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  const from = d.toISOString().slice(0, 10);
  const uses = new Map();
  for (const x of state.tx) {
    if (x.deleted || x.fixed || !(x.date >= from && x.date <= today)) continue;
    uses.set(x.catId, (uses.get(x.catId) || 0) + 1);
  }
  return liveCats(state).sort((a, b) => (uses.get(b.id) || 0) - (uses.get(a.id) || 0) || a.order - b.order);
}
