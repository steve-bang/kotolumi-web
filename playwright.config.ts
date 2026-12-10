import { defineConfig, devices } from '@playwright/test';

// Firebase Hosting emulator (started by `npm run test:e2e`) serves the static export, like production.
const BASE_URL = 'http://127.0.0.1:5000';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: BASE_URL, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [{ name: 'mobile', use: { ...devices['Pixel 7'], browserName: 'chromium' } }],
});
