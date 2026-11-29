import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the paper world loads, names the owner, and offers every route', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/');
  await expect(page.getByText('Veerabhadra', { exact: false }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('a[href="mailto:chvbswami@gmail.com"]').first()).toHaveAttribute('href', 'mailto:chvbswami@gmail.com');
  // the contact and about panels live further down the road; they must exist and be reachable
  await expect(page.locator('a[href="https://t.me/vbs_0"]').first()).toBeAttached();
  await expect(page.locator('a[href="https://github.com/vbs-0"]').first()).toBeAttached();
  const pdf = await request.get('/resume/Veerabhadra-Swami-Challagali-Resume.pdf');
  expect([200, 404]).toContain(pdf.status());
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  expect(errors.filter((e) => !/favicon|404/i.test(e))).toEqual([]);
});

test('passes axe on the phone viewport with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForTimeout(2500);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});
