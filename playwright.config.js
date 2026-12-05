// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.(?:ts|js)$/,
  timeout: 60_000,
  fullyParallel: false,       // shared public site hai, tests ek-ek chalayenge
  retries: 0,                 // flaky test chhupana nahi hai
  reporter: [['html'], ['list'], ['./utils/checkout-reporter.ts']],
  use: {
    baseURL: 'https://practicesoftwaretesting.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
