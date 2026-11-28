import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import sharp from 'sharp';
import { profile, projects } from '../../src/content';

async function frame(target: Locator): Promise<Buffer> {
  return sharp(await target.screenshot()).resize(160, 100).removeAlpha().raw().toBuffer();
}
function changed(a: Buffer, b: Buffer): number {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i]! - b[i]!) > 12) n++;
  return n / a.length;
}

test('loads without errors and says who this is, with every contact route', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/?intro=off');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Challagali');
  await expect(page.locator(`a[href="mailto:${profile.email}"]:visible`).first()).toBeVisible();
  await expect(page.locator(`a[href="tel:${profile.phone.e164}"]`)).toHaveCount(1);
  const resume = await page.locator('.bar a[download]').getAttribute('href');
  const pdf = await request.get(resume!);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  for (const p of projects) await expect(page.locator(`#p-${p.id}`)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the intro boots, condenses and hands over to the hero, and can be skipped', async ({ page }) => {
  await page.goto('/?intro=on');
  expect(await page.evaluate(() => document.documentElement.classList.contains('intro'))).toBe(true);
  await expect(page.locator('[data-loader]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/intro/, { timeout: 6000 });
  await expect(page.locator('[data-loader]')).toBeHidden({ timeout: 3000 });
  await expect(page.locator('h1')).toBeVisible();

  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/?intro=on');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.locator('html')).not.toHaveClass(/intro/, { timeout: 2000 });
});

test('the swarm draws moving frames once it boots', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/?intro=off');
  await expect(page.locator('html')).toHaveClass(/\bgl\b/, { timeout: 15000 });
  const canvas = page.locator('[data-swarm]');
  const a = await frame(canvas);
  await expect.poll(async () => changed(a, await frame(canvas)), { timeout: 8000 }).toBeGreaterThan(0.001);
  expect(errors).toEqual([]);
});

test('scrolling a layer into view names it in the bar and the layer gauge', async ({ page, isMobile }) => {
  await page.goto('/?intro=off');
  await page.locator('#protocol').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY + 60));
  await expect(page.locator('[data-depth-name]')).toHaveText('Protocols and crypto');
  if (!isMobile) await expect(page.locator('.gauge a[aria-current="location"]')).toHaveAttribute('href', '#protocol');
  await page.locator('#record').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY + innerHeight * 0.6));
  await expect(page.locator('[data-day-now]')).toContainText(/Day \d+ of \d+/);
});

test('reduced motion gets a calm page with a gentle swarm and an opt-in to full motion', async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?intro=on');
  const calm = () => page.evaluate(() => document.documentElement.classList.contains('rm'));
  expect(await calm()).toBe(true);
  await expect(page.locator('[data-loader]')).toBeHidden();
  await expect(page.locator('.wi')).toHaveCount(0);
  await expect(page.locator('#p-pam h3')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('gl')), { timeout: 15000 }).toBe(true);
  const toggle = page.getByRole('button', { name: 'Full motion' });
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await Promise.all([page.waitForEvent('load'), toggle.click()]);
  expect(await calm()).toBe(false);
  await expect(page.getByRole('button', { name: 'Full motion' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.classList.contains('intro'))).toBe(true);
});

test('reduced motion without WebGL shows the still art', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?webgl=off');
  await expect(page.locator('#interface .art-wrap')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.classList.contains('gl'))).toBe(false);
});

test('without WebGL the still art stands in for the swarm', async ({ page }) => {
  await page.goto('/?intro=off&webgl=off');
  await page.waitForTimeout(1000);
  await expect(page.locator('html')).not.toHaveClass(/\bgl\b/);
  await expect(page.locator('#top .art-wrap')).toBeVisible();
});

test('without JavaScript every fact, project and contact route is readable', async ({ browser, baseURL, isMobile, viewport }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport, isMobile, hasTouch: isMobile });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-loader]')).toBeHidden();
    for (const p of projects) await expect(page.locator(`#p-${p.id} h3`)).toBeVisible();
    await expect(page.locator(`a[href="mailto:${profile.email}"]:visible`).first()).toBeVisible();
    await expect(page.getByText('Shipped, day by day.')).toBeVisible();
  } finally { await context.close(); }
});

test('passes axe (WCAG 2.2 AA)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?webgl=off');
  await page.evaluate(async () => {
    for (const el of document.querySelectorAll('.reveal')) { el.scrollIntoView(); await new Promise((r) => setTimeout(r, 15)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(700);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test('old addresses send visitors to the right place', async ({ page }) => {
  await page.goto('/phone/');
  await expect(page).toHaveURL(/\/(\?.*)?$/);
  await page.goto('/work/pam/');
  await expect(page).toHaveURL(/#p-pam$/);
});

test('a reel scrubs through its screens', async ({ page }) => {
  await page.goto('/?intro=off');
  const reel = page.locator('#p-pam [data-reel]');
  await reel.scrollIntoViewIfNeeded();
  const scrub = reel.locator('[data-reel-scrub]');
  await scrub.fill('200');
  await expect(reel.locator('[data-reel-index]')).toHaveText('3');
});

test('Pause motion stops the moving parts and survives a reload', async ({ page }) => {
  await page.goto('/?intro=off');
  const pause = page.getByRole('button', { name: 'Pause motion' });
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveClass(/paused/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Pause motion' })).toHaveAttribute('aria-pressed', 'true');
});
