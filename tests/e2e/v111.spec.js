import { test, expect } from '@playwright/test';

// v1.11: «المصاريف» in the phone bar leaves the reports; on a touch screen «سجّل صرف» opens without
// popping up the keyboard (the category is picked first, then the amount is tapped).
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function seed(page) {
  await page.clock.setFixedTime(new Date('2026-12-01T17:50:00'));
  await page.goto('./');
  await expect(page.locator('#welcome')).toBeVisible();
  await page.evaluate(async () => {
    const store = await import('./core/store.js');
    const m = await import('./core/model.js');
    const mo = await import('./core/months.js');
    const s = m.createState(m.DEFAULT_CAT_KEYS);
    mo.setIncome(s, '2026-12', 656000);
    m.addTx(s, { catId: 'cat.food', amount: 5000, date: '2026-11-30' });
    await store.saveState(s);
    await store.saveSettings({ lang: 'ar', onboarded: true, lastBackupAt: Date.now(), seenVersion: '9.9' });
  });
  await page.goto('./#expenses');
  await page.reload();
  await expect(page.locator('#app')).toBeVisible();
}
const exp = (page) => page.locator('#bNav a[data-r="expenses"]');

test('«المصاريف» in the phone bar leaves the reports, also when coming back from another page', async ({ page }) => {
  await seed(page);
  await page.locator('#bNav [data-rep]').tap();
  await expect(page.locator('#t-rep')).toBeVisible();
  await exp(page).tap();
  await expect(page.locator('#t-rep')).toBeHidden();
  await expect(page.locator('#tab-sum')).toHaveAttribute('aria-selected', 'true');
  // reports → home → «المصاريف»: the summary, not the reports again
  await page.locator('#bNav [data-rep]').tap();
  await page.locator('#bNav a[data-r="home"]').tap();
  await expect(page.locator('#view-home')).toBeVisible();
  await exp(page).tap();
  await expect(page.locator('#view-expenses')).toBeVisible();
  await expect(page.locator('#t-rep')).toBeHidden();
  // another tab is kept: budget → home → «المصاريف» is still the budget
  await page.locator('#tab-bud').tap();
  await page.locator('#bNav a[data-r="home"]').tap();
  await exp(page).tap();
  await expect(page.locator('#tab-bud')).toHaveAttribute('aria-selected', 'true');
});

test('on a touch screen «سجّل صرف» opens with no field focused; tapping the amount focuses it', async ({ page }) => {
  await seed(page);
  expect(await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)).toBe(false);
  await page.locator('#fab').tap();
  const sheet = page.locator('#logSheet');
  await expect(sheet).toHaveClass(/\bon\b/);
  await expect(sheet).toBeFocused(); // the dialog itself: no text field, so no keyboard
  await sheet.locator('#logChips [data-c="cat.food"]').tap();
  await expect(page.locator('#logAmt')).not.toBeFocused();
  await page.locator('#logAmt').tap();
  await expect(page.locator('#logAmt')).toBeFocused();
  await page.locator('#logAmt').fill('12');
  await sheet.locator('button[type=submit]').tap();
  await expect(page.locator('#toast')).toHaveText('سُجّل 12 ر.س · الأكل');
});
