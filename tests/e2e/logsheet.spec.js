import { test, expect } from '@playwright/test';

// «سجّل صرف» (model أ+ب): the five most used categories first, each with what is left of it, the rest
// behind «+N أخرى»; the date and a «+ ملاحظة» button share one row. Clock pinned to 15 Nov 2026.
test.use({ viewport: { width: 390, height: 844 } });

async function seed(page) {
  await page.clock.setFixedTime(new Date('2026-11-15T10:00:00'));
  await page.goto('./');
  await expect(page.locator('#welcome')).toBeVisible();
  await page.evaluate(async () => {
    const store = await import('./core/store.js');
    const m = await import('./core/model.js');
    const mo = await import('./core/months.js');
    const s = m.createState(m.DEFAULT_CAT_KEYS);
    for (const n of ['Steam', 'القهوة', 'الصيدلية']) m.addCategory(s, n);
    mo.setIncome(s, '2026-11', 800000);
    mo.setBudget(s, '2026-11', 'cat.food', 120000);
    mo.setBudget(s, '2026-11', 'cat.transport', 50000);
    const coffee = s.cats.find((c) => c.name === 'القهوة').id;
    const uses = [['cat.food', 6], [coffee, 5], ['cat.transport', 4], ['cat.mobileNet', 3], ['cat.bills', 2], ['cat.savings', 1]];
    for (const [id, n] of uses) for (let i = 0; i < n; i++) m.addTx(s, { catId: id, amount: id === 'cat.transport' ? 15000 : 1000, date: `2026-11-${String(2 + i).padStart(2, '0')}` });
    m.setCategoryColor(s, 'cat.food', 'green');
    await store.saveState(s);
    await store.saveSettings({ lang: 'ar', onboarded: true, lastBackupAt: Date.now() });
  });
  await page.goto('./#expenses');
  await page.reload();
  await expect(page.locator('#app')).toBeVisible();
}

test('most used first with what is left, the rest behind «+N أخرى», a short note button', async ({ page }) => {
  await seed(page);
  await page.locator('#fab').click();
  const sheet = page.locator('#logSheet');
  await expect(sheet).toHaveClass(/\bon\b/);
  const names = sheet.locator('#logChips [data-c] .cn');
  // the last logged spending (الادخار, once) stays picked and in view, in place of the fifth
  await expect(names).toHaveText(['الأكل', 'القهوة', 'البنزين والمواصلات', 'نت الجوال', 'الادخار']);
  await expect(sheet.locator('#logMore')).toHaveText('⁦+7⁩ أخرى');
  await expect(sheet.locator('[data-c="cat.food"] small')).toHaveText('باقي 1,140');
  await expect(sheet.locator('[data-c="cat.transport"] small')).toHaveText('تجاوز 100');
  await expect(sheet.locator('[data-c="cat.transport"]')).toHaveClass(/\bneg\b/);
  await expect(sheet.locator('[data-c="cat.mobileNet"] small')).toHaveText('صرفت 30'); // no budget: only what was spent
  await expect(sheet.locator('[data-c="cat.mobileNet"]')).not.toHaveClass(/\bneg\b/);
  await expect(sheet.locator('[data-c="cat.food"] .cn i')).toHaveCount(1); // its colour dot
  await expect(sheet.locator('button[type=submit]')).toHaveAccessibleName(/^سجّل في «الادخار»/);
  await page.waitForTimeout(600); // let the sheet finish sliding up
  await page.screenshot({ path: 'test-results/logsheet-phone.png' });

  await sheet.locator('#logMore').click();
  await expect(names).toHaveCount(12);
  await expect(sheet.locator('#logMore')).toHaveText('أقل');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/logsheet-more.png' });
  await expect(sheet.locator('[data-c="cat.housing"] small')).toHaveCount(0); // no budget, nothing spent → no line
  await sheet.locator('[data-c] .cn', { hasText: 'Steam' }).click();
  await expect(sheet.locator('button[type=submit]')).toHaveAccessibleName(/^سجّل في «Steam»/);

  await expect(sheet.locator('#logNote')).toBeHidden();
  await sheet.locator('#logNoteBtn').click();
  await expect(sheet.locator('#logNote')).toBeFocused();
  await expect(sheet.locator('#logNoteBtn')).toBeHidden();
  await sheet.locator('#logNote').fill('لعبة');
  await page.locator('#logAmt').fill('60');
  await sheet.locator('button[type=submit]').click();
  await expect(page.locator('#toast')).toHaveText('سُجّل 60 ر.س · Steam');

  // reopened: the note is folded again and Steam, now the last logged, stays in view
  await page.locator('#fab').click();
  await expect(sheet.locator('#logNote')).toBeHidden();
  await expect(sheet.locator('#logNoteBtn')).toBeVisible();
  await expect(names.last()).toHaveText('Steam');
  await expect(sheet.locator('[aria-pressed=true] .cn')).toHaveText('Steam');
  // nothing in the sheet is wider than the screen
  expect(await page.evaluate(() => document.querySelector('#logSheet').scrollWidth <= innerWidth)).toBe(true);
});
