// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.(?:ts|js)$/,
  timeout: 60_000,
  fullyParallel: false, // Keep tests in the same file sequential.
  retries: 0, // Report the result of the first attempt.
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
