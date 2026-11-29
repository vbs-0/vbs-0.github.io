import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/paper',
  timeout: 60_000,
  workers: 2,
  use: {
    channel: 'chrome',
    baseURL: 'http://127.0.0.1:4362',
    launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome', deviceScaleFactor: 1 } },
  ],
  webServer: {
    command: 'node scripts/serve-dist.mjs paper/dist 4362',
    url: 'http://127.0.0.1:4362',
    reuseExistingServer: true,
  },
});
