import { defineConfig, devices } from '@playwright/test';

/** Runs against a site that is already up (npm run dev, or a production build). Uses the installed Chrome unless E2E_CHANNEL says otherwise. */
const channel = process.env.E2E_CHANNEL ?? 'chrome';
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  timeout: 60_000,
  workers: 2,
  reporter: [['list']],
  use: { baseURL: process.env.E2E_URL ?? 'http://localhost:3000', channel: channel === 'bundled' ? undefined : channel, locale: 'en-IN', trace: 'off', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: channel === 'bundled' ? undefined : channel } },
    { name: 'android', use: { ...devices['Pixel 7'], channel: channel === 'bundled' ? undefined : channel } },
    // Same engine, iPhone size and identity. Set E2E_WEBKIT=1 after "npx playwright install webkit" for the real Safari engine.
    { name: 'iphone', use: process.env.E2E_WEBKIT ? { ...devices['iPhone 15'], channel: undefined } : { ...devices['iPhone 15'], defaultBrowserType: undefined, browserName: 'chromium' } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'], defaultBrowserType: undefined, browserName: 'chromium' } },
  ],
});
