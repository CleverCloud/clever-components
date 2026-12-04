/**
 * Runs the browser benchmarks of `bench/browser` in Chromium, Firefox and WebKit, and prints the
 * results as Markdown tables. Memory is measured in Chromium only, through the DevTools protocol.
 *
 * Usage: pnpm bench [--browsers=chromium,firefox,webkit] [--impls=cc-virtualizer,cc-logs]
 *          [--scenarios=mount,stream,pin,resize,scroll,memory] [--limits=10000,100000] [--rates=10,100,1000,10000] [--quick]
 *          [--cgroup=<container>] [--css=<a style to add to the page>]
 *          [--query=<name=value&...>] [--output=<directory>]
 *
 * `--query` adds parameters to the page URL: `ccLogsWrap=1` turns `wrap-lines` on for `cc-logs`.
 *
 * `PW_WS_ENDPOINT` and `PW_WS_BROWSERS` connect to a Playwright server (see `tasks/playwright-server.sh`), as for
 * `pnpm test:cross-browser`.
 * With `--cgroup`, the CPU time and memory of every process of that Docker container (the browser,
 * its GPU and raster threads included) are measured in every browser: run the browsers there.
 */
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { arch, cpus, platform } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';

// Playwright comes with `@web/test-runner-playwright`: not a direct dependency.
const { chromium, firefox, webkit } = createRequire(import.meta.resolve('@web/test-runner-playwright'))('playwright');

/** Most milliseconds a case may take. */
const CASE_TIMEOUT = 120_000;

async function withTimeout(ms, promise) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`Timed out after ${ms} ms`));
        }, ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

const BROWSERS = { chromium, firefox, webkit };
const ALL_IMPLS = ['baseline', 'cc-virtualizer', 'cc-logs', 'naive'];
/** The smart components whose logs the `memory` scenario converts, see `browser/memory.js`. */
const SOURCES = ['app-runtime', 'addon-runtime', 'app-access'];

const { values: args } = parseArgs({
  options: {
    browsers: { default: 'chromium,firefox,webkit', type: 'string' },
    cgroup: { type: 'string' },
    css: { type: 'string' },
    output: { type: 'string' },
    query: { type: 'string' },
    impls: { default: ALL_IMPLS.join(','), type: 'string' },
    limits: { default: '10000,100000', type: 'string' },
    quick: { default: false, type: 'boolean' },
    rates: { type: 'string' },
    scenarios: { default: 'mount,stream,pin,resize,scroll', type: 'string' },
  },
});

const list = (value) =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');

const impls = list(args.impls);
const scenarios = new Set(list(args.scenarios));
const quick = args.quick;

function cases() {
  const result = [];
  const counts = quick ? [10_000, 100_000] : [10_000, 100_000, 1_000_000];
  const rates =
    args.rates === undefined ? (quick ? [100, 1000] : [10, 100, 1000, 10_000]) : list(args.rates).map(Number);
  const duration = quick ? 2000 : 5000;
  for (const impl of impls) {
    if (scenarios.has('mount')) {
      for (const count of counts) {
        // Every item in the DOM: a million would take minutes.
        if (impl !== 'naive' || count <= 100_000) {
          result.push({
            count,
            impl,
            label: `${count.toLocaleString('en')} items`,
            run: { params: { count, impl }, scenario: 'mount' },
          });
        }
      }
    }
    if (scenarios.has('stream')) {
      for (const rate of rates) {
        if (impl !== 'naive' || rate <= 1000) {
          result.push({
            count: 0,
            impl,
            label: `${rate.toLocaleString('en')} items/s`,
            run: { params: { duration, impl, rate }, scenario: 'stream' },
          });
        }
      }
    }
    if (scenarios.has('pin') && impl !== 'naive') {
      for (const rate of quick ? [100] : [100, 1000]) {
        result.push({
          count: 0,
          impl,
          label: `${rate.toLocaleString('en')} items/s`,
          run: { params: { duration: quick ? 1000 : 2000, impl, rate }, scenario: 'pin' },
        });
      }
    }
    if (scenarios.has('resize') && impl !== 'naive') {
      const count = 10_000;
      const frames = quick ? 60 : 120;
      for (const [axis, rate] of [
        ['width', 0],
        ['height', 0],
        ['width', 100],
      ]) {
        result.push({
          count: rate > 0 ? 0 : count,
          impl,
          label: `${axis}${rate > 0 ? `, streaming ${rate} items/s` : ''}`,
          run: { params: { axis, count, frames, impl, rate }, scenario: 'resize' },
        });
      }
    }
    if (scenarios.has('memory') && impl === 'cc-logs') {
      // 0 logs: what `cc-logs` keeps on its own, subtracted to get the memory per log.
      for (const source of SOURCES) {
        for (const limit of [0, ...list(args.limits).map(Number)]) {
          result.push({
            count: 0,
            impl,
            label: `${source}, ${limit.toLocaleString('en')} logs`,
            run: { params: { limit, source }, scenario: 'memory' },
          });
        }
      }
    }
    if (scenarios.has('scroll') && impl !== 'naive') {
      const count = 100_000;
      result.push({
        count,
        impl,
        label: `${count.toLocaleString('en')} items`,
        run: { params: { count, frames: quick ? 120 : 300, impl, step: 400 }, scenario: 'scroll' },
      });
    }
  }
  return result;
}

/**
 * Chromium metrics after a garbage collection: JavaScript heap, DOM heap (Blink's own heap, where
 * the DOM nodes live), DOM nodes, layout and script time.
 */
async function chromiumMetrics(session) {
  await session.send('HeapProfiler.collectGarbage');
  const { metrics } = await session.send('Performance.getMetrics');
  const heap = await session.send('Runtime.getHeapUsage');
  return {
    ...Object.fromEntries(metrics.map((metric) => [metric.name, metric.value])),
    domHeap: heap.embedderHeapUsedSize,
    // Typed arrays and strings moved out of the heap (such as those given to the DOM) included.
    jsHeap: heap.usedSize + heap.backingStorageSize,
  };
}

/** The cgroup directory of a Docker container. */
function cgroupOf(container) {
  const id = execFileSync('docker', ['inspect', '-f', '{{.Id}}', container], {
    encoding: 'utf8',
  }).trim();
  return `/sys/fs/cgroup/system.slice/docker-${id}.scope`;
}

const cgroup = args.cgroup === undefined ? undefined : cgroupOf(args.cgroup);

/** A field of a cgroup stat file. */
function field(text, name) {
  return Number(new RegExp(`^${name} (\\d+)$`, 'mu').exec(text)?.[1] ?? Number.NaN);
}

/** CPU time (µs) and anonymous memory (bytes) of every process of the cgroup. */
async function cgroupUsage(path) {
  const [cpu, memory] = await Promise.all([
    readFile(`${path}/cpu.stat`, 'utf8'),
    readFile(`${path}/memory.stat`, 'utf8'),
  ]);
  return { cpuUs: field(cpu, 'usage_usec'), memory: field(memory, 'anon') };
}

async function runCase(browser, name, url, entry) {
  const context = await browser.newContext({ viewport: { height: 800, width: 800 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    console.error(`  page error: ${error.message}`);
  });
  await page.goto(url);
  await page.waitForFunction(() => globalThis.bench !== undefined);
  await page.evaluate((count) => {
    globalThis.bench?.prepare(count);
  }, entry.count);

  // One session: enabling the Performance domain resets its counters.
  const session = name === 'chromium' ? await context.newCDPSession(page) : undefined;
  await session?.send('Performance.enable');
  await session?.send('HeapProfiler.enable');
  const before = session === undefined ? {} : await chromiumMetrics(session);
  const usage = cgroup === undefined ? undefined : await cgroupUsage(cgroup);
  const start = performance.now();
  const metrics = await withTimeout(
    CASE_TIMEOUT,
    page.evaluate(async (run) => {
      const api = globalThis.bench;
      if (api === undefined) {
        throw new Error('No bench API');
      }
      return api.run(run);
    }, entry.run),
  ).catch(async (error) => {
    await context.close();
    throw error;
  });
  if (cgroup !== undefined && usage !== undefined) {
    const wall = performance.now() - start;
    const after = await cgroupUsage(cgroup);
    // All the threads of the browser, per second of the case: 1000 is one core.
    metrics['cpuMsPerS'] = (after.cpuUs - usage.cpuUs) / wall;
    metrics['memoryMB'] = (after.memory - usage.memory) / 2 ** 20;
  }
  if (session !== undefined) {
    const after = await chromiumMetrics(session);
    const delta = (key) => (after[key] ?? 0) - (before[key] ?? 0);
    // Memory kept by the list, after a garbage collection, items excluded.
    metrics['jsHeapMB'] = delta('jsHeap') / 2 ** 20;
    metrics['domHeapMB'] = delta('domHeap') / 2 ** 20;
    metrics['cdpNodes'] = after['Nodes'] ?? Number.NaN;
    metrics['layoutMs'] = (delta('LayoutDuration') + delta('RecalcStyleDuration')) * 1000;
    metrics['scriptMs'] = delta('ScriptDuration') * 1000;
  }
  await context.close();
  return metrics;
}

const COLUMNS = {
  memory: [
    ['failed', 'failed'],
    ['jsHeapMB', 'JS heap (MB)'],
    ['bytesPerLog', 'JS heap per log (B)'],
    ['domHeapMB', 'DOM heap (MB)'],
    ['memoryMB', 'memory (MB)'],
    ['domNodes', 'DOM elements'],
  ],
  mount: [
    ['failed', 'failed'],
    ['mountMs', 'mount (ms)'],
    ['cpuMsPerS', 'CPU (ms/s)'],
    ['memoryMB', 'memory (MB)'],
    ['domNodes', 'DOM elements'],
    ['jsHeapMB', 'JS heap (MB)'],
    ['domHeapMB', 'DOM heap (MB)'],
    ['layoutMs', 'style+layout (ms)'],
    ['scriptMs', 'script (ms)'],
  ],
  pin: [
    ['failed', 'failed'],
    ['pushed', 'items pushed'],
    ['fps', 'fps'],
    ['frameP95', 'frame p95 (ms)'],
    ['cpuMsPerS', 'CPU (ms/s)'],
    ['followedFirst', 'follows'],
    ['anchorDriftMax', 'top item drift (px)'],
    ['anchorLostFrames', 'top item lost (frames)'],
    ['followsAgain', 'follows again'],
    ['windowErrors', 'errors'],
  ],
  resize: [
    ['failed', 'failed'],
    ['fps', 'fps'],
    ['frameP95', 'frame p95 (ms)'],
    ['longFrames', 'frames > 33 ms'],
    ['cpuMsPerS', 'CPU (ms/s)'],
    ['blankFrames', 'blank frames'],
    ['anchorMovedFrames', 'top item changed (frames)'],
    ['anchorShiftItems', 'top item shift (items)'],
    ['followsEnd', 'shows last'],
    ['windowErrors', 'errors'],
  ],
  scroll: [
    ['failed', 'failed'],
    ['fps', 'fps'],
    ['cpuMsPerS', 'CPU (ms/s)'],
    ['frameP95', 'frame p95 (ms)'],
    ['frameMax', 'frame max (ms)'],
    ['blankFrames', 'blank frames'],
    ['domNodes', 'DOM elements'],
    ['layoutMs', 'style+layout (ms)'],
    ['scriptMs', 'script (ms)'],
    ['windowErrors', 'errors'],
  ],
  stream: [
    ['failed', 'failed'],
    ['pushed', 'items pushed'],
    ['fps', 'fps'],
    ['frameP95', 'frame p95 (ms)'],
    ['longFrames', 'frames > 33 ms'],
    ['cpuMsPerS', 'CPU (ms/s)'],
    ['followsEnd', 'shows last'],
    ['endGapPx', 'last item gap (px)'],
    ['pushUsPerItem', 'push (µs/item)'],
    ['memoryMB', 'memory (MB)'],
    ['domNodesMax', 'DOM elements max'],
    ['jsHeapMB', 'JS heap (MB)'],
    ['domHeapMB', 'DOM heap (MB)'],
    ['windowErrors', 'errors'],
  ],
};

const TITLES = {
  memory: 'Memory: logs of a smart component kept by cc-logs, at its limit',
  mount: 'Mount: from the items to the first rendered frame',
  pin: 'Pin: scroll up while streaming, the top item must stay; scroll back down, follow again',
  resize: 'Resize every other frame: the top item must stay, or the last one while streaming',
  scroll: 'Scroll: 400 px per frame through variable-height items',
  stream: 'Stream: items appended in many small tasks, following the end',
};

function format(value) {
  if (value === undefined || Number.isNaN(value)) {
    return '';
  }
  if (Math.abs(value) >= 100) {
    return Math.round(value).toLocaleString('en');
  }
  return value.toFixed(Math.abs(value) >= 10 ? 1 : 2);
}

function markdown(results) {
  const lines = [];
  const browsers = [...new Set(results.map((result) => result.browser))];
  for (const scenario of ['memory', 'mount', 'stream', 'pin', 'resize', 'scroll']) {
    for (const browser of browsers) {
      const rows = results.filter((result) => result.browser === browser && result.case.run.scenario === scenario);
      if (rows.length === 0) {
        continue;
      }
      const columns = COLUMNS[scenario].filter(([key]) => rows.some((row) => row.metrics[key] !== undefined));
      lines.push(`### ${TITLES[scenario]} (${browser})`, '');
      lines.push(`| implementation | case | ${columns.map(([, title]) => title).join(' | ')} |`);
      lines.push(`| --- | --- | ${columns.map(() => '---:').join(' | ')} |`);
      for (const row of rows) {
        const cells = columns.map(([key]) => format(row.metrics[key]));
        lines.push(`| ${row.case.impl} | ${row.case.label} | ${cells.join(' | ')} |`);
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}

/** The JS heap per log of the `memory` cases, the case without logs of the same browser and source subtracted. */
function perLog(results) {
  const memory = results.filter((result) => result.case.run.scenario === 'memory');
  for (const result of memory) {
    const { limit, source } = result.case.run.params;
    const empty = memory.find(
      (other) =>
        other.browser === result.browser &&
        other.case.run.params.source === source &&
        other.case.run.params.limit === 0,
    );
    if (limit > 0 && empty?.metrics.jsHeapMB !== undefined && result.metrics.jsHeapMB !== undefined) {
      result.metrics['bytesPerLog'] = ((result.metrics.jsHeapMB - empty.metrics.jsHeapMB) * 2 ** 20) / limit;
    }
  }
}

async function main() {
  const root = dirname(fileURLToPath(import.meta.url));
  const server = await createServer({
    configFile: false,
    logLevel: 'error',
    resolve: {
      // Production builds of the dependencies: Lit in dev mode checks and logs on every render.
      conditions: ['module', 'browser', 'production'],
    },
    root: join(root, 'browser'),
    server: {
      fs: { allow: [join(root, '..')] },
      host: '127.0.0.1',
      port: 0,
    },
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (address == null || address === undefined || typeof address === 'string') {
    throw new Error('No server address');
  }
  const query = new URLSearchParams(args.query);
  if (args.css !== undefined) {
    query.set('css', args.css);
  }
  const url = `http://127.0.0.1:${address.port}/${query.size === 0 ? '' : `?${query.toString()}`}`;

  const wsEndpoint = process.env['PW_WS_ENDPOINT'];
  const remote = process.env['PW_WS_BROWSERS']?.split(',');
  const results = [];
  try {
    for (const name of list(args.browsers)) {
      const type = BROWSERS[name];
      if (type === undefined) {
        throw new Error(`Unknown browser: ${name}`);
      }
      const browser =
        wsEndpoint !== undefined && (remote === undefined || remote.includes(name))
          ? await type.connect(wsEndpoint)
          : await type.launch();
      console.error(`${name} ${browser.version()}`);
      for (const entry of cases()) {
        console.error(`  ${entry.run.scenario} ${entry.impl} ${entry.label}`);
        try {
          results.push({
            browser: name,
            case: entry,
            metrics: await runCase(browser, name, url, entry),
          });
        } catch (error) {
          console.error(`  failed: ${String(error)}`);
          results.push({ browser: name, case: entry, metrics: { failed: 1 } });
        }
      }
      await browser.close();
    }
  } finally {
    await server.close();
  }

  perLog(results);
  const cpu = cpus()[0]?.model ?? 'unknown CPU';
  const header = `Run on ${new Date().toISOString().slice(0, 10)}, ${platform()} ${arch()}, ${cpu}, headless.\n`;
  const report = `${header}\n${markdown(results)}`;
  const output = args.output === undefined ? join(root, 'results') : resolve(args.output);
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'results.json'), JSON.stringify(results, null, 2));
  await writeFile(join(output, 'results.md'), report);
  console.log(report);
}

await main();
