import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:4173' },
  // Started in order, one after the other, so the two builds never share .next or out/ at once.
  webServer: [
    {
      // A preview build with no endpoint (disconnected mode, R57), moved to out-preview/.
      command: 'npm run serve:preview',
      url: 'http://localhost:4174',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { LYNK_PREVIEW: '1', NEXT_PUBLIC_WAITLIST_ENDPOINT: '' },
    },
    {
      command: 'npm run build && npm run serve',
      url: 'http://localhost:4173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { NEXT_PUBLIC_WAITLIST_ENDPOINT: 'https://waitlist.test/join' },
    },
  ],
  projects: [
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
});
