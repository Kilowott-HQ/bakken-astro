import { defineConfig, devices } from '@playwright/test';

// `astro preview` is unsupported with @astrojs/vercel, so the e2e server builds the static output
// in fixture mode (with the dev-only kitchen sink) and serves .vercel/output/static with sirv.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
      animations: 'disabled',
      caret: 'hide',
      stylePath: './tests/e2e/screenshot.css',
    },
  },
  use: { baseURL: 'http://localhost:4321' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build:e2e && npm run serve:e2e',
    url: 'http://localhost:4321/_dev/kitchen-sink/',
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
