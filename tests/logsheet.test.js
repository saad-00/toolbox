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
