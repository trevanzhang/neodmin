import { defineConfig, devices } from '@playwright/test';

const port = 3100;
const localBaseURL = `http://127.0.0.1:${port}`;
const baseURL = process.env.PLAYWRIGHT_BASE_URL?.trim() || localBaseURL;
const skipWebServer = process.env.PLAYWRIGHT_SKIP_WEBSERVER === 'true';
const authFile = 'playwright/.auth/admin.json';
const userAuthFile = 'playwright/.auth/user.json';
const useSystemChrome = process.env.PLAYWRIGHT_USE_SYSTEM_CHROME === 'true';
const bunExecutable = process.env.npm_execpath?.toLowerCase().includes('bun')
  ? process.env.npm_execpath
  : 'bun';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    ...(useSystemChrome ? { channel: 'chrome' } : {}),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  webServer: skipWebServer
    ? undefined
    : {
        command: `"${bunExecutable}" run dev -- --hostname 127.0.0.1 --port ${port}`,
        url: `${localBaseURL}/en/auth/sign-in`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
          DATABASE_URL: 'file:./data/neodmin-e2e.db',
          BETTER_AUTH_SECRET: 'neodmin-e2e-secret-0123456789abcdef',
          BETTER_AUTH_URL: localBaseURL,
          NEXT_PUBLIC_APP_URL: localBaseURL
        }
      },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/
    },
    {
      name: 'chromium',
      testIgnore: [/permissions\.anonymous\.spec\.ts/, /permissions\.user\.spec\.ts/],
      use: {
        ...devices['Desktop Chrome'],
        storageState: authFile
      },
      dependencies: ['setup']
    },
    {
      name: 'anonymous',
      testMatch: /permissions\.anonymous\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome']
      },
      dependencies: ['setup']
    },
    {
      name: 'standard-user',
      testMatch: /permissions\.user\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: userAuthFile
      },
      dependencies: ['setup']
    }
  ]
});
