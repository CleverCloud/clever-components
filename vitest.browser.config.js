import { playwright } from '@vitest/browser-playwright';
// eslint-disable-next-line import-x/extensions
import { defineConfig } from 'vitest/config';
import { browserTestExcludes, browserTestPatterns } from './vitest/browser-test-files.js';

export default defineConfig({
  test: {
    name: 'browser',
    include: browserTestPatterns,
    exclude: browserTestExcludes,
    allowOnly: process.env.CI !== 'true',
    setupFiles: ['./vitest/browser-setup.js'],
    testTimeout: 10_000,
    browser: {
      enabled: true,
      headless: true,
      ui: false,
      provider: playwright({
        contextOptions: {
          locale: 'en-US',
          timezoneId: 'Europe/Paris',
          permissions: ['clipboard-read', 'clipboard-write'],
        },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
