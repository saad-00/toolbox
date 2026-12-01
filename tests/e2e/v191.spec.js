import { test, expect } from '@playwright/test';

// v1.9.1: the budget rows and the report chart on a phone (both reported from a real phone).
test.use({ viewport: { width: 360, height: 800 } });

async function seed(page) {
  await page.clock.setFixedTime(new Date('2026-12-01T17:50:00'));
  await page.goto('./');
  await expect(page.locator('#welcome')).toBeVisible();
  await page.evaluate(async () => {
    const store = await import('./core/store.js');
    const m = await import('./core/model.js');
    const mo = await import('./core/months.js');
    const s = m.createState([]);
    const ids = ['نت الجوال', 'البنزين والمواصلات', 'youtube premium', 'ANTHROPIC'].map((n) => m.addCategory(s, n));
    mo.setMonthStart(s, 27);
    for (const mon of ['2026-09', '2026-10', '2026-11', '2026-12']) { mo.setIncome(s, mon, 656000); ids.forEach((id) => mo.setBudget(s, mon, id, 17175)); }
    for (const mon of ['2026-09', '2026-10', '2026-11']) ids.forEach((id, i) => m.addTx(s, { catId: id, amount: 10000 + i * 7000, date: `${mon}-1${i}` }));
    await store.saveState(s);
    await store.saveSettings({ lang: 'ar', onboarded: true, lastBackupAt: Date.now(), seenVersion: '9.9' });
  });
  await page.goto('./#expenses');
  await page.reload();
  await expect(page.locator('#app')).toBeVisible();
}
const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('budget rows: the name keeps its width and the average sits on its own line', async ({ page }) => {
  await seed(page);
  await page.locator('#tab-bud').click();
  const rows = page.locator('#exBuds .brow');
  await expect(rows).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    const name = await rows.nth(i).locator('.b-name').boundingBox();
    const avg = await rows.nth(i).locator('.b-avg').boundingBox();
    const use = await rows.nth(i).locator('[data-use]').boundingBox();
    expect(name.width).toBeGreaterThan(100);
    expect(avg.y).toBeGreaterThan(name.y + name.height - 4); // below the name, not beside it
    expect(use.width).toBeGreaterThan(40); // «استخدمه» on one line
    expect(use.height).toBeLessThan(50);
  }
  expect(await noSideScroll(page)).toBe(true);
});

test('report chart: the tip of every month stays on screen', async ({ page }) => {
  await seed(page);
  await page.locator('[data-rep]').first().click();
  const cols = page.locator('.rc-col');
  await expect(cols).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await cols.nth(i).hover(); // a tap on a phone
    const tip = await cols.nth(i).locator('.rc-tip').boundingBox();
    expect(tip.x).toBeGreaterThanOrEqual(0);
    expect(tip.x + tip.width).toBeLessThanOrEqual(360);
  }
  expect(await noSideScroll(page)).toBe(true);
});
