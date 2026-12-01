import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createState, addCategory, addTx, deleteTx, catsByUse } from '../core/model.js';

test('catsByUse: most hand-logged in the last 60 days first; ties keep the user’s order', () => {
  const s = createState([]);
  const a = addCategory(s, 'أ'), b = addCategory(s, 'ب'), c = addCategory(s, 'ج'), d = addCategory(s, 'د');
  addTx(s, { catId: c, amount: 100, date: '2026-11-30' });
  addTx(s, { catId: c, amount: 100, date: '2026-10-05' });
  addTx(s, { catId: b, amount: 100, date: '2026-12-01' });
  // older than 60 days, a deleted one, and a fixed expense's own entry do not count
  for (let i = 0; i < 5; i++) addTx(s, { catId: d, amount: 100, date: '2026-09-01' });
  const gone = addTx(s, { catId: a, amount: 100, date: '2026-11-20' });
  addTx(s, { catId: a, amount: 100, date: '2026-11-21' });
  addTx(s, { catId: a, amount: 100, date: '2026-11-22' });
  deleteTx(s, gone);
  s.tx.push({ id: 'fx-1-2026-11', month: '2026-11', catId: b, amount: 100, date: '2026-11-27', note: '', fixed: 'f1', deleted: false, updatedAt: 1 });
  s.tx.push({ id: 'fx-1-2026-12', month: '2026-12', catId: b, amount: 100, date: '2026-11-28', note: '', fixed: 'f1', deleted: false, updatedAt: 1 });
  assert.deepEqual(catsByUse(s, '2026-12-01').map((x) => x.id), [a, c, b, d]);
  // with no spending at all, the categories keep their own order
  const e = createState([]); const ids = ['x', 'y', 'z'].map((n) => addCategory(e, n));
  assert.deepEqual(catsByUse(e, '2026-12-01').map((x) => x.id), ids);
});

test('a fixed expense is logged once per date, even after the month start day changes', async () => {
  const { addFixed, applyFixed } = await import('../tools/expenses/fixed.js');
  const { setMonthStart } = await import('../core/months.js');
  const s = createState([]);
  const c = addCategory(s, 'اشتراك');
  addFixed(s, { catId: c, amount: 2699, day: 3 }, '2026-10-01');
  applyFixed(s, '2026-11-20');
  assert.deepEqual(s.tx.map((x) => x.date), ['2026-10-03', '2026-11-03']);
  setMonthStart(s, 5); // 3 Nov now falls in the October period, under another key
  applyFixed(s, '2026-11-20');
  assert.deepEqual(s.tx.map((x) => x.date), ['2026-10-03', '2026-11-03']);
  // one the user deleted stays deleted
  deleteTx(s, s.tx[1].id);
  setMonthStart(s, 1);
  applyFixed(s, '2026-11-20');
  assert.equal(s.tx.filter((x) => !x.deleted).length, 1);
});

test('a category with a fixed expense cannot be deleted; a merge brings it back if one side deleted it', async () => {
  const { addFixed } = await import('../tools/expenses/fixed.js');
  const { deleteCategory } = await import('../core/model.js');
  const { mergeStates } = await import('../core/merge.js');
  const s = createState([]);
  const c = addCategory(s, 'اشتراك');
  const other = JSON.parse(JSON.stringify(s));
  addFixed(s, { catId: c, amount: 100, day: 3 }, '2026-11-01');
  assert.throws(() => deleteCategory(s, c), /category-has-fixed/);
  other.cats[0].deleted = true; other.cats[0].updatedAt = Date.now() + 1000;
  const m = mergeStates(s, other);
  assert.equal(m.cats[0].deleted, false);
});

test('daily allowance holds back unpaid installments and fixed expenses still to come this month', async () => {
  const { dailyAllowance } = await import('../tools/expenses/calc.js');
  const { addFixed, applyFixed } = await import('../tools/expenses/fixed.js');
  const { addPlan } = await import('../tools/expenses/installments.js');
  const { setIncome } = await import('../core/months.js');
  const s = createState([]);
  const c = addCategory(s, 'إيجار');
  setIncome(s, '2026-11', 600000); // 6,000
  addTx(s, { catId: c, amount: 100000, date: '2026-11-02' }); // spent 1,000
  addFixed(s, { catId: c, amount: 150000, day: 25 }, '2026-11-01'); // rent 1,500 on the 25th
  addPlan(s, { provider: 'تابي', item: 'جوال', total: 120000, n: 4, start: '2026-11-20' }); // 300 due 20 Nov
  applyFixed(s, '2026-11-11');
  let d = dailyAllowance(s, '2026-11', '2026-11-11'); // 20 days left
  assert.equal(d.held, 150000 + 30000);
  assert.equal(d.free, 600000 - 100000 - 180000);
  assert.equal(d.perDay, 16000); // 3,200 / 20 = 160
  // on the 25th the rent is logged, so it is spending, not held back
  applyFixed(s, '2026-11-25');
  d = dailyAllowance(s, '2026-11', '2026-11-25');
  assert.equal(d.held, 30000);
  assert.equal(d.rem, 600000 - 100000 - 150000);
  assert.equal(dailyAllowance(s, '2026-12', '2026-11-25'), null); // not inside that month
});
