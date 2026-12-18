import { defineConfig, devices } from '@playwright/test';
const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy;
const proxy = process.env.LOCAL_PROXY ? { server: process.env.LOCAL_PROXY } : (proxyUrl ? (()=>{ const u=new URL(proxyUrl); return { server:`${u.protocol}//${u.host}`, username:decodeURIComponent(u.username), password:decodeURIComponent(u.password) }; })() : undefined);
export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  workers: 4,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'results/results.json' }],
  ],
  outputDir: 'test-results',
  use: {
    baseURL: 'https://varqah.ink',
    proxy,
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 45_000,
  },
  projects: [
    { name: 'Chrome-Desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'Safari-WebKit-Desktop', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'Galaxy-A56-Chrome', use: { browserName: 'chromium', viewport: { width: 412, height: 892 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-A566B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' } },
    { name: 'iPhone-Safari-WebKit', use: { ...devices['iPhone 15'] } },
  ],
});
