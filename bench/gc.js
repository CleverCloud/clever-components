/**
 * Measures the garbage collections while logs stream into `cc-logs` (the `gc` scenario of `bench/browser/gc.js`), in
 * Chromium, Firefox and WebKit, with the frames the page renders meanwhile.
 *
 * Usage: node bench/gc.js [--browsers=chromium,firefox,webkit] [--sources=app-runtime] [--limits=10000,100000]
 *          [--rates=100,1000] [--sinks=cc-logs,none,objects,columnar,arena] [--repeat=1]
 *          [--history=100000 --throttles=1000/10,1000/100] [--buffers=none,16,500] [--filter] [--smart]
 *
 * `--history` loads that many logs of a past date range into an empty `cc-logs`, as fast as the throttle the request
 * asks for allows (`elements/milliseconds`, the default of `LogsStream` when not given), and measures until all are
 * loaded. `--buffers` replaces the timeout of the buffer of `LogsStream` (ms), `none` appends every log on its own.
 * `--smart` mounts the real `cc-logs-app-runtime-beta` instead of `LogsStream` and `cc-logs` alone, against a mocked
 * API: the state it renders at every flush is measured too. `--filter` types in the message filter of the full `cc-logs` instead, in each mode, while the stream runs: the time
 * from each keystroke to the frame that shows its result. [--duration=10000] [--warmup=4000] [--query=<name=value&...>] [--output=<directory>]
 *
 * Every browser comes from `bench/gc-server.js`, run in the Playwright image by `bench/gc-server.sh`, which keeps the
 * output of the browser: the garbage collections are read from it in Firefox (`JS_GC_PROFILE`) and WebKit
 * (`JSC_logGC`), and from a trace in Chromium (`MinorGC` and `MajorGC` events, on the main thread of the page).
 * `GC_DIR` is the host directory the server writes to (`/w` in the container).
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';

const pw = createRequire(import.meta.resolve('@web/test-runner-playwright'))('playwright');

const { values: args } = parseArgs({
  options: {
    buffers: { default: '', type: 'string' },
    filter: { default: false, type: 'boolean' },
    smart: { default: false, type: 'boolean' },
    browsers: { default: 'chromium,firefox,webkit', type: 'string' },
    duration: { default: '10000', type: 'string' },
    limits: { default: '10000,100000', type: 'string' },
    output: { type: 'string' },
    query: { type: 'string' },
    rates: { default: '100,1000', type: 'string' },
    repeat: { default: '1', type: 'string' },
    history: { default: '0', type: 'string' },
    sinks: { default: 'cc-logs', type: 'string' },
    throttles: { default: '', type: 'string' },
    sources: { default: 'app-runtime', type: 'string' },
    warmup: { default: '4000', type: 'string' },
  },
});

const LAUNCHER = process.env['GC_LAUNCHER'] ?? 'http://127.0.0.1:3130';
const GC_DIR = process.env['GC_DIR'];
if (GC_DIR === undefined) {
  throw new Error('GC_DIR: the host directory mounted as /w in the launcher container');
}

const list = (value) =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');

/** How each browser reports its garbage collections. */
const LAUNCH = {
  chromium: { env: {} },
  firefox: { env: { JS_GC_PROFILE: '0', JS_GC_PROFILE_NURSERY: '0' } },
  // eslint-disable-next-line camelcase -- the name of a JavaScriptCore option
  webkit: { env: { JSC_logGC: '1' } },
};

const percentile = (values, fraction) => {
  if (values.length === 0) {
    return 0;
  }
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))];
};

/** Pauses (ms) of a kind of collection: count, sum, max, 99th percentile. */
function summary(prefix, pauses, seconds) {
  return {
    [`${prefix}Count`]: pauses.length,
    [`${prefix}MsPerS`]: pauses.reduce((sum, pause) => sum + pause, 0) / seconds,
    [`${prefix}Max`]: pauses.length === 0 ? 0 : Math.max(...pauses),
    [`${prefix}P99`]: percentile(pauses, 0.99),
  };
}

/**
 * Firefox, `JS_GC_PROFILE=0` and `JS_GC_PROFILE_NURSERY=0`: a `MinorGC:` line per minor collection (total in µs), a
 * `MajorGC:` line per slice of a major collection (total in ms). The content process is the one with the most minor
 * collections.
 */
function parseFirefox(text) {
  /** @type {Map<string, {minor: number[], major: number[]}>} */
  const byPid = new Map();
  for (const line of text.split('\n')) {
    const match = /^(MinorGC|MajorGC):\s+(\d+)\s+(.*)$/u.exec(line);
    if (match == null) {
      continue;
    }
    const [, kind, pid, rest] = match;
    const tokens = rest.trim().split(/\s+/u);
    const entry = byPid.get(pid) ?? { major: [], minor: [] };
    byPid.set(pid, entry);
    if (kind === 'MinorGC') {
      // Runtime Timestamp Reason PRate OldKB NewKB Dedup total
      entry.minor.push(Number(tokens[7]) / 1000);
    } else {
      // Runtime Timestamp Reason States(a -> b) [FSNR] SizeKB MllcKB Zs Cs Rs Budget total
      let index = 6;
      if (!/^[\d.]+$/u.test(tokens[index])) {
        index++;
      }
      entry.major.push(Number(tokens[index + 6]));
    }
  }
  const content = [...byPid.values()].sort((a, b) => b.minor.length - a.minor.length)[0] ?? { major: [], minor: [] };
  return content;
}

/**
 * WebKit, `JSC_logGC=1`: a cycle starts with `START <size> => EdenCollection|FullCollection`, every stop-the-world
 * increment logs `p=<ms>ms`, the cycle ends with `END]`.
 */
function parseWebkit(text) {
  const minor = [];
  const major = [];
  let scope = 'Eden';
  for (const line of text.split('\n')) {
    if (!line.startsWith('[GC<')) {
      continue;
    }
    const start = /=> (Eden|Full)Collection/u.exec(line);
    if (start != null) {
      scope = start[1];
    }
    for (const pause of line.matchAll(/ p=([\d.]+)ms/gu)) {
      (scope === 'Eden' ? minor : major).push(Number(pause[1]));
    }
  }
  return { major, minor };
}

/** Main thread pauses of a major collection: its atomic pause and the steps of incremental marking. */
const MAJOR_EVENTS = new Set(['MajorGC', 'V8.GCIncrementalMarking', 'V8.GCIncrementalMarkingStart']);

/** Chromium trace: the GC events of the main thread of the page. */
function parseChromium(events) {
  const mainThreads = new Set(
    events
      .filter((event) => event.name === 'thread_name' && event.args?.name === 'CrRendererMain')
      .map((event) => `${event.pid}:${event.tid}`),
  );
  const minor = [];
  const major = [];
  const names = new Map();
  for (const event of events) {
    if (!mainThreads.has(`${event.pid}:${event.tid}`) || event.dur === undefined) {
      continue;
    }
    if (/GC/u.test(event.name)) {
      names.set(event.name, (names.get(event.name) ?? 0) + event.dur / 1000);
    }
    if (event.name === 'MinorGC') {
      minor.push(event.dur / 1000);
    } else if (MAJOR_EVENTS.has(event.name)) {
      major.push(event.dur / 1000);
    }
  }
  return { major, minor, names: Object.fromEntries(names) };
}

/** Rejects when the page does not answer in time: a main thread that never gets idle again. */
async function withTimeout(ms, promise) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** The median of each metric over the runs of a case: Firefox varies a lot from one run to the next. */
function median(runs) {
  const metrics = {};
  for (const key of Object.keys(runs[0])) {
    const values = runs.map((run) => run[key]).filter((value) => typeof value === 'number');
    if (values.length > 0) {
      metrics[key] = percentile(values, 0.5);
    }
  }
  return metrics;
}

async function size(path) {
  try {
    return (await stat(path)).size;
  } catch {
    return 0;
  }
}

async function runCase(name, url, params, duration) {
  const logName = `${name}-${params.sink}-${params.source}-${params.limit}-${params.rate}-${params.historyCount}-${params.buffer ?? 'default'}${params.smart ? '-smart' : ''}.log`;
  const query = new URLSearchParams({
    browser: name,
    env: JSON.stringify(LAUNCH[name].env),
    log: `/w/out/${logName}`,
  });
  const response = await fetch(`${LAUNCHER}/launch?${query}`);
  const endpoint = await response.text();
  if (!response.ok) {
    throw new Error(endpoint);
  }
  const browser = await pw[name].connect(endpoint);
  try {
    const context = await browser.newContext({ viewport: { height: 800, width: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });
    await page.goto(url);
    await page.waitForFunction(() => globalThis.bench !== undefined);
    await withTimeout(
      params.warmup + 120_000,
      page.evaluate((p) => globalThis.bench.gcStart(p), params),
    );

    if (params.filter) {
      const filter = await withTimeout(
        120_000,
        page.evaluate(() => globalThis.bench.gcMeasureFilter()),
      );
      await page.evaluate(() => globalThis.bench.gcStop());
      return { ...filter, errors: errors.length };
    }

    const logPath = join(GC_DIR, 'out', logName);
    const session = name === 'chromium' ? await context.newCDPSession(page) : undefined;
    const events = [];
    if (session !== undefined) {
      session.on('Tracing.dataCollected', ({ value }) => events.push(...value));
      await session.send('Tracing.start', {
        traceConfig: { includedCategories: ['devtools.timeline', 'v8', 'disabled-by-default-v8.gc', '__metadata'] },
        transferMode: 'ReportEvents',
      });
    }
    const from = await size(logPath);
    // History: until every log is loaded, a timeout aside. Live: for `duration`.
    const frames =
      params.historyCount > 0
        ? await withTimeout(
            150_000,
            page.evaluate(
              ([count, ms]) => globalThis.bench.gcMeasureHistory(count, ms),
              [params.historyCount, 120_000],
            ),
          )
        : await withTimeout(
            duration + 30_000,
            page.evaluate((ms) => globalThis.bench.gcMeasure(ms), duration),
          );
    const to = await size(logPath);
    let gc;
    if (session !== undefined) {
      const complete = new Promise((resolveComplete) => session.once('Tracing.tracingComplete', resolveComplete));
      await session.send('Tracing.end');
      await complete;
      gc = parseChromium(events);
    } else {
      // Give the browser time to write its output.
      await new Promise((resolveWait) => setTimeout(resolveWait, 300));
      const text = (await readFile(logPath)).subarray(from, to).toString('utf8');
      gc = name === 'firefox' ? parseFirefox(text) : parseWebkit(text);
    }
    await page.evaluate(() => globalThis.bench.gcStop());
    const seconds = (frames.loadMs ?? duration) / 1000;
    return {
      ...frames,
      ...summary('minor', gc.minor, seconds),
      ...summary('major', gc.major, seconds),
      errors: errors.length,
      gcNames: gc.names,
    };
  } finally {
    await browser.close().catch(() => undefined);
    await fetch(`${LAUNCHER}/close`).catch(() => undefined);
  }
}

const COLUMNS = [
  ['loadMs', 'load (ms)'],
  ['logsPerS', 'sent/s'],
  ['appendedPerS', 'appended/s'],
  ['rendersPerS', 'renders/s'],
  ['fps', 'fps'],
  ['frameP95', 'frame p95 (ms)'],
  ['frameMax', 'frame max (ms)'],
  ['frames50', 'frames > 50 ms'],
  ['minorCount', 'minor GCs'],
  ['minorMsPerS', 'minor (ms/s)'],
  ['minorMax', 'minor max (ms)'],
  ['majorCount', 'major pauses'],
  ['majorMsPerS', 'major (ms/s)'],
  ['majorMax', 'major max (ms)'],
  ['looseMean', 'loose mean (ms)'],
  ['looseMax', 'loose max (ms)'],
  ['strictMean', 'strict mean (ms)'],
  ['strictMax', 'strict max (ms)'],
  ['regexMean', 'regex mean (ms)'],
  ['regexMax', 'regex max (ms)'],
  ['looseClear', 'clear (ms)'],
  ['errors', 'errors'],
];

function format(value) {
  if (value === undefined || Number.isNaN(value)) {
    return '';
  }
  if (Math.abs(value) >= 100) {
    return Math.round(value).toLocaleString('en');
  }
  return value.toFixed(Math.abs(value) >= 10 ? 1 : 2);
}

async function main() {
  const root = dirname(fileURLToPath(import.meta.url));
  const server = await createServer({
    configFile: false,
    logLevel: 'error',
    // Its own cache of the optimized dependencies.
    cacheDir: join(root, '..', 'node_modules', '.vite', 'gc'),
    // `@clevercloud/client` may be a link to a local checkout that changed since the last run.
    optimizeDeps: { force: true },
    resolve: {
      conditions: ['module', 'browser', 'production'],
    },
    root: join(root, 'browser'),
    // No reload of the page when a file changes during a run: a case would fail half-way.
    server: { fs: { strict: false }, hmr: false, host: '127.0.0.1', port: 0, watch: null },
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (address == null || typeof address === 'string') {
    throw new Error('No server address');
  }
  const query = args.query === undefined ? '' : `?${args.query}`;
  const url = `http://127.0.0.1:${address.port}/${query}`;
  const duration = Number(args.duration);
  const results = [];
  try {
    for (const name of list(args.browsers)) {
      for (const source of list(args.sources)) {
        for (const limit of list(args.limits).map(Number)) {
          for (const rate of list(args.rates).map(Number)) {
            for (const sink of list(args.sinks)) {
              for (const throttleText of args.throttles === '' ? [''] : list(args.throttles)) {
                for (const bufferText of args.buffers === '' ? [''] : list(args.buffers)) {
                  const buffer = bufferText === '' ? undefined : bufferText === 'none' ? 'none' : Number(bufferText);
                  const [elements, per] = throttleText.split('/').map(Number);
                  const throttle = throttleText === '' ? undefined : { elements, per };
                  const historyCount = Number(args.history);
                  const filter = args.filter;
                  const params = {
                    buffer,
                    filter,
                    historyCount,
                    smart: args.smart,
                    limit,
                    rate,
                    sink,
                    source,
                    throttle,
                    warmup: Number(args.warmup),
                  };
                  const bufferLabel = bufferText === '' ? '' : `, buffer ${bufferText}`;
                  const label =
                    (historyCount > 0
                      ? `${sink}, ${source}, history of ${historyCount.toLocaleString('en')} logs, throttle ${throttleText || 'default'}`
                      : `${sink}, ${source}, ${limit.toLocaleString('en')} logs, ${rate.toLocaleString('en')} logs/s`) +
                    bufferLabel +
                    (args.smart ? ', smart' : '');
                  console.error(`${name} ${label}`);
                  try {
                    const runs = [];
                    for (let run = 0; run < Number(args.repeat); run++) {
                      runs.push(await runCase(name, url, params, duration));
                    }
                    results.push({ browser: name, label, metrics: median(runs), params, runs });
                    await save(results);
                  } catch (error) {
                    console.error(`  failed: ${String(error)}`);
                    results.push({ browser: name, label, metrics: { failed: 1 }, params });
                  }
                }
              }
            }
          }
        }
      }
    }
  } finally {
    await server.close();
  }
  const report = await save(results);
  console.log(report);
}

const output =
  args.output === undefined ? join(dirname(fileURLToPath(import.meta.url)), 'results', 'gc') : resolve(args.output);

/** Writes the results so far, as JSON and as Markdown tables. */
async function save(results) {
  const lines = [];
  for (const name of new Set(results.map((result) => result.browser))) {
    lines.push(`### ${name}`, '', `| case | ${COLUMNS.map(([, title]) => title).join(' | ')} |`);
    lines.push(`| --- | ${COLUMNS.map(() => '---:').join(' | ')} |`);
    for (const result of results.filter((entry) => entry.browser === name)) {
      lines.push(`| ${result.label} | ${COLUMNS.map(([key]) => format(result.metrics[key])).join(' | ')} |`);
    }
    lines.push('');
  }
  const report = lines.join('\n');
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'results.json'), JSON.stringify(results, null, 2));
  await writeFile(join(output, 'results.md'), report);
  return report;
}

await main();
