/**
 * Runs in the Playwright image (see `gc-server.sh`): launches a browser on request, with garbage collection logging
 * turned on through its environment, and writes its output to a file for `gc.js` to read.
 *
 * GET /launch?browser=<name>&log=<file>&env=<JSON object>&args=<JSON array>: launches the browser, answers its
 * WebSocket endpoint. Closes the one launched before, if any.
 * GET /close: closes the browser.
 */
import { createWriteStream } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';

// Installed by `gc-server.sh`, at the version of the `playwright` package of the repository.
const playwright = createRequire('/tmp/pw/node_modules/')('playwright-core');

/** @type {{ server: any, log: import('node:fs').WriteStream } | null} */
let current = null;

async function close() {
  if (current != null) {
    const { log, server } = current;
    current = null;
    await server.close();
    await new Promise((resolve) => {
      log.end(resolve);
    });
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  try {
    if (url.pathname === '/launch') {
      await close();
      const log = createWriteStream(url.searchParams.get('log') ?? '/dev/null');
      const server = await playwright[url.searchParams.get('browser') ?? 'chromium'].launchServer({
        args: JSON.parse(url.searchParams.get('args') ?? '[]'),
        env: { ...process.env, ...JSON.parse(url.searchParams.get('env') ?? '{}') },
        headless: true,
        host: '127.0.0.1',
        port: 0,
      });
      server.process().stdout.on('data', (data) => log.write(data));
      server.process().stderr.on('data', (data) => log.write(data));
      current = { log, server };
      response.end(server.wsEndpoint());
    } else if (url.pathname === '/close') {
      await close();
      response.end('closed');
    } else {
      response.end('gc-server');
    }
  } catch (error) {
    response.statusCode = 500;
    response.end(String(error?.stack ?? error));
  }
}).listen(3130, '127.0.0.1', () => {
  console.log('gc-server ready');
});
