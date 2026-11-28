import { expect, test } from '@playwright/test';

/**
 * The phone budget: Chrome at 390×844 with the CPU slowed 4×, scrolling the whole page.
 * Reports the frame intervals and the long tasks after first paint, and holds the agreed limits.
 */
test('holds 30 fps and no long task over 200 ms on a slowed-down phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the budget is defined for the phone profile');
  test.setTimeout(120_000);
  const cdp = await page.context().newCDPSession(page);
  await page.addInitScript(() => {
    (window as unknown as { __long: number[] }).__long = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) (window as unknown as { __long: number[] }).__long.push(e.duration);
    }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto('/?intro=off');
  await expect(page.locator('html')).toHaveClass(/\bgl\b/, { timeout: 20000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { (window as unknown as { __long: number[] }).__long.length = 0; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const result = await page.evaluate(async () => {
    const gaps: number[] = [];
    const end = document.documentElement.scrollHeight - innerHeight;
    let last = performance.now();
    const t0 = last;
    await new Promise<void>((resolve) => {
      const step = (now: number) => {
        gaps.push(now - last);
        last = now;
        const p = Math.min(1, (now - t0) / 14000);
        window.scrollTo(0, end * p);
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    gaps.sort((a, b) => a - b);
    const q = (x: number) => gaps[Math.floor((gaps.length - 1) * x)]!;
    return { frames: gaps.length, median: q(0.5), p95: q(0.95), long: (window as unknown as { __long: number[] }).__long };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log(`phone 4x CPU: ${result.frames} frames, median ${result.median.toFixed(1)} ms, p95 ${result.p95.toFixed(1)} ms, long tasks ${JSON.stringify(result.long.map((d) => Math.round(d)))}`);
  expect(result.median).toBeLessThanOrEqual(33.4);
  expect(Math.max(0, ...result.long)).toBeLessThanOrEqual(200);
});
