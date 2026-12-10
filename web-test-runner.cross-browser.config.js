import { playwrightLauncher } from '@web/test-runner-playwright';
import { createRequire } from 'node:module';
import defaultWtrConfig from './web-test-runner.config.js';

// The components whose tests also run in Firefox and WebKit: they depend on layout, scrolling and resize timings, which
// differ between engines.
const CROSS_BROWSER_FILES = ['src/components/cc-virtualizer/*.test.js', 'src/components/cc-logs/*.test.js'];

// `BROWSERS=chromium,firefox` narrows the browsers.
const products = (process.env.BROWSERS ?? 'chromium,firefox,webkit').split(',').map((name) => name.trim());

// `PW_WS_ENDPOINT` runs the browsers in a Playwright server instead of launching them, for hosts where Playwright cannot
// run them (WebKit on most Linux distributions other than Ubuntu), see `tasks/playwright-server.sh`.
// `PW_WS_BROWSERS=webkit` only runs some of them there.
const wsEndpoint = process.env.PW_WS_ENDPOINT;
if (wsEndpoint != null) {
  const remote = process.env.PW_WS_BROWSERS?.split(',').map((name) => name.trim());
  // The Playwright instance the launcher uses: not a direct dependency.
  const playwright = createRequire(import.meta.resolve('@web/test-runner-playwright'))('playwright');
  for (const product of products) {
    if (remote == null || remote.includes(product)) {
      playwright[product].launch = () => playwright[product].connect(wsEndpoint);
    }
  }
}

export default {
  ...defaultWtrConfig,
  files: CROSS_BROWSER_FILES,
  groups: [],
  browsers: products.map((product) =>
    playwrightLauncher({
      product,
      // Tests rely on frames and resize observations: one page at a time, as with Chrome in the default config.
      concurrency: 1,
      createBrowserContext: ({ browser }) => browser.newContext({ timezoneId: 'Europe/Paris' }),
    }),
  ),
};
