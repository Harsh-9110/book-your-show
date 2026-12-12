import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  timeout: 90000,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'docs/results/browser.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    headless: true,
    trace: 'retain-on-failure',
    launchOptions: {
      ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
        : {}),
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--no-zygote'],
    },
  },
  webServer: [
    {
      command: 'npm run serve:e2e -w backend',
      url: 'http://127.0.0.1:3001/api/health',
      timeout: 60000,
      reuseExistingServer: !process.env.CI,
      env: { CORS_ORIGINS: 'http://127.0.0.1:5173,http://localhost:5173' },
    },
    {
      command: 'npm run dev -w frontend -- --host 127.0.0.1 --port 5173',
      url: 'http://127.0.0.1:5173',
      timeout: 60000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
