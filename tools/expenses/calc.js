// Monthly summary matching the Excel sheet. All values are integer halalas.
// Pure: never mutates state (a missing month reads as income 0 / empty budget).
import { liveCats, getCategory } from '../../core/model.js';
import { ensureMonth, txMonth, monthStartOf, periodProgress, dateInPeriod } from '../../core/months.js';
import { dueIn } from './installments.js';
import { liveFixed } from './fixed.js';

// What a month will look like: a month with no record shows the auto-copy it would get on first
// write, computed on a shallow copy so browsing never creates records.
export function projectedState(state, month) {
  if (state.months[month]) return state;
  const copy = { ...state, months: { ...state.months } };
  ensureMonth(copy, month);
  return copy;
}

export function monthSummary(state, month) {
  const rec = state.months[month];
  const income = rec ? rec.income : 0;
  const budgets = rec ? rec.budget : {};
  const live = state.tx.filter((x) => !x.deleted && txMonth(state, x) === month);

  const rows = liveCats(state).map((c) => {
    const spent = live.reduce((a, x) => (x.catId === c.id ? a + x.amount : a), 0);
    const budget = budgets[c.id] || 0;
    return { catId: c.id, spent, budget, left: budget - spent };
  });

  const byProvider = new Map();
  let duePaid = 0; let dueAll = 0;
  for (const d of dueIn(state, month)) {
    dueAll += d.amount;
    if (d.paid) duePaid += d.amount;
    const p = byProvider.get(d.plan.provider) || { provider: d.plan.provider, due: 0, paid: 0 };
    p.due += d.amount;
    if (d.paid) p.paid += d.amount;
    byProvider.set(d.plan.provider, p);
  }

  const spent = rows.reduce((a, r) => a + r.spent, 0) + duePaid;
  const budgetTotal = rows.reduce((a, r) => a + r.budget, 0) + dueAll;
  return {
    income, spent, budgetTotal,
    remainingNow: income - spent,
    remainingActual: income - budgetTotal,
    rows, providers: [...byProvider.values()],
  };
}

// What this month still owes beyond what is logged: unpaid installments due in it, and active fixed
// expenses whose day is still to come (applyFixed logs the rest on their day).
export function heldBack(state, month, today) {
  let held = 0;
  for (const d of dueIn(state, month)) if (!d.paid) held += d.amount;
  const s = monthStartOf(state);
  for (const f of liveFixed(state)) {
    const cat = getCategory(state, f.catId);
    if (!f.active || !cat || cat.deleted || !(f.since <= month)) continue;
    const date = dateInPeriod(month, f.day, s);
    if (date <= today || state.tx.some((x) => x.fixed === f.id && x.date === date)) continue;
    held += f.amount;
  }
  return held;
}

// «تقدر تصرفها يومياً»: what is left of the income after the spending so far and what is held back,
// shared over the days left (today included), in whole riyals. null outside the month or without income.
export function dailyAllowance(state, month, today) {
  const prog = periodProgress(month, today, monthStartOf(state));
  const sum = monthSummary(projectedState(state, month), month);
  if (!prog || !(sum.income > 0)) return null;
  const held = heldBack(state, month, today);
  const free = sum.remainingNow - held;
  return { rem: sum.remainingNow, held, free, left: prog.left, perDay: free > 0 ? Math.floor(free / prog.left / 100) * 100 : 0 };
}
