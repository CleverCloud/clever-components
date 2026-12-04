/**
 * The `gc` scenario: logs streamed into `cc-logs`, already full up to its limit, through the whole path of the
 * console but the network: the SSE response of a mocked `fetch`, the stream of `@clevercloud/client`, `LogsStream`
 * (buffer, progress), the conversion of the smart component, then `cc-logs`. The runner measures the garbage
 * collections meanwhile.
 *
 * @import { Log } from '../../src/components/cc-logs/cc-logs.types.js'
 * @import { CcLogs } from '../../src/components/cc-logs/cc-logs.js'
 */

import { StreamAddonRuntimeLogCommand } from '@clevercloud/client/cc-api-commands/log/stream-addon-runtime-log-command.js';
import { StreamApplicationAccessLogCommand } from '@clevercloud/client/cc-api-commands/log/stream-application-access-log-command.js';
import { StreamApplicationRuntimeLogCommand } from '@clevercloud/client/cc-api-commands/log/stream-application-runtime-log-command.js';
import { convertLog as convertAddonRuntimeLog } from '../../src/components/cc-logs-addon-runtime/convert-log.js';
import { convertLog as convertApplicationAccessLog } from '../../src/components/cc-logs-app-access/convert-log.js';
import { convertLog as convertApplicationRuntimeLog } from '../../src/components/cc-logs-app-runtime/convert-log.js';
import { CcLogsLoadingOverflowAcceptEvent } from '../../src/components/cc-logs-loading-progress/cc-logs-loading-progress.events.js';
import { Buffer } from '../../src/lib/buffer.js';
import { getCcApiClientWithOAuth } from '../../src/lib/cc-api-client.js';
import { LogsStream } from '../../src/lib/logs/logs-stream.js';
import { INSTANCES, makeLogs, payloadText } from './memory.js';

const API_CONFIG = {
  API_HOST: location.origin,
  OAUTH_CONSUMER_KEY: 'key',
  OAUTH_CONSUMER_SECRET: 'secret',
  API_OAUTH_TOKEN: 'token',
  API_OAUTH_TOKEN_SECRET: 'token-secret',
};

/** SSE event of each source. */
const EVENTS = { 'addon-runtime': 'RESOURCE_LOG', 'app-access': 'ACCESS_LOG', 'app-runtime': 'APPLICATION_LOG' };

/** Distinct SSE payloads, cycled through: their making is not part of what is measured. */
const POOL_SIZE = 20_000;

/** @type {Array<string>} */
let pool = [];

/**
 * Logs per second the mocked API sends, set by `start()`.
 */
let rate = 0;
/**
 * Logs of history to send, as fast as the throttle the request asks for allows, then the end of the stream: the load of
 * a past date range. 0 for a live stream at `rate`.
 */
let history = 0;
let sent = 0;
/** Logs given to `cc-logs` (or the sink) so far: fewer than sent when the page does not keep up. */
let appended = 0;
/** Renders of the smart component so far. */
let renders = 0;

const DEPLOYMENT_ID = 'deployment_0000';
const STARTED_AT = new Date(Date.now() - 86_400_000).toISOString();

/**
 * The answers of the API to the requests of `cc-logs-app-runtime.smart.js`, before the commands reshape them: the
 * instances of `INSTANCES`, all up, and their deployment, succeeded.
 *
 * @param {string} url
 */
function apiResponse(url) {
  const { pathname } = new URL(url, location.href);
  const instance = (raw, index) => ({
    applicationId: 'app_0000',
    creationDate: STARTED_AT,
    deletionDate: null,
    deploymentId: DEPLOYMENT_ID,
    flavor: 'nano',
    hypervisorId: 'hv_0000',
    id: raw.id,
    index,
    isBuildVm: false,
    name: raw.name,
    ownerId: 'orga_0000',
    state: 'UP',
  });
  if (pathname.endsWith('/instances')) {
    return INSTANCES.map(instance);
  }
  const instanceMatch = /\/instances\/([^/]+)$/u.exec(pathname);
  if (instanceMatch != null) {
    const index = INSTANCES.findIndex((raw) => raw.id === instanceMatch[1]);
    return instance(INSTANCES[index], index);
  }
  if (pathname.includes('/deployments/')) {
    return {
      applicationId: 'app_0000',
      hasDedicatedBuild: false,
      id: DEPLOYMENT_ID,
      origin: { action: 'DEPLOY', constraints: [], priority: 'NORMAL', source: 'API' },
      ownerId: 'orga_0000',
      startDate: STARTED_AT,
      state: 'SUCCEEDED',
      steps: [{ date: STARTED_AT, state: 'SUCCEEDED' }],
      version: { commitId: '0123456789abcdef' },
    };
  }
  return {};
}

/**
 * Mocks `fetch` for the logs endpoints: an SSE response that sends the logs due every 10 ms, the way the API throttles
 * them, and a heartbeat every second. Other requests get an empty JSON object.
 *
 * @param {string} event
 */
function mockFetch(event) {
  const encoder = new TextEncoder();
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!url.includes('/v4/logs/')) {
      return new Response(JSON.stringify(apiResponse(url)), { headers: { 'content-type': 'application/json' } });
    }
    const signal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
    const query = new URL(url, location.href).searchParams;
    // At most `throttleElements` logs every `throttlePerInMilliseconds`, as the API sends history.
    const throttleElements = Number(query.get('throttleElements') ?? 1000);
    const throttlePer = Number(query.get('throttlePerInMilliseconds') ?? 10);
    let timer;
    const body = new ReadableStream({
      start(controller) {
        let start = performance.now();
        let lastHeartbeat = start;
        let due = 0;
        const tick = () => {
          const now = performance.now();
          if (history > 0) {
            due = Math.min(throttleElements, history - sent);
          } else {
            due += ((now - start) * rate) / 1000;
          }
          start = now;
          let text = '';
          while (due >= 1) {
            const index = sent % pool.length;
            text += `event: ${event}\nid: ${sent}\ndata: ${pool[index]}\n\n`;
            sent++;
            due--;
          }
          if (now - lastHeartbeat >= 1000) {
            text += 'event: HEARTBEAT\ndata: \n\n';
            lastHeartbeat = now;
          }
          if (history > 0 && sent >= history) {
            text += 'event: END_OF_STREAM\ndata: {"endedBy":"UNTIL_REACHED"}\n\n';
            controller.enqueue(encoder.encode(text));
            controller.close();
            return;
          }
          if (text !== '') {
            controller.enqueue(encoder.encode(text));
          }
          timer = setTimeout(tick, history > 0 ? throttlePer : 10);
        };
        controller.enqueue(encoder.encode('event: HEARTBEAT\ndata: \n\n'));
        timer = setTimeout(tick, 10);
        signal?.addEventListener('abort', () => {
          clearTimeout(timer);
          try {
            controller.error(signal.reason);
          } catch {
            // already closed
          }
        });
      },
      cancel() {
        clearTimeout(timer);
      },
    });
    void realFetch;
    return new Response(body, { headers: { 'content-type': 'text/event-stream' } });
  };
}

/**
 * The `LogsStream` of a smart component, appending to a `cc-logs`.
 *
 * @extends {LogsStream<any, Log>}
 */
class BenchLogsStream extends LogsStream {
  /**
   * @param {string} source
   * @param {CcLogs} component
   */
  constructor(source, component, sink, { watermark = 1, throttle, bufferTimeout } = {}) {
    // Live: `cc-logs` is already full, the stream overflows at once, and the overflow is accepted during the warm-up,
    // as a user would, so that the measure sees the steady state where every log pushes an old one out.
    super(watermark, { bufferTimeout });
    /** @type {{ elements: number, per: number } | undefined} Replaces the throttle of `LogsStream`. */
    this._throttle = throttle;
    this._source = source;
    this._component = component;
    this._sink = sink;
    /** @type {Map<string, any>} */
    this._instances = new Map(INSTANCES.map((instance) => [instance.id, instance]));
  }

  async _createStream(dateRange, maxRetryCount, throttleElements, throttlePerInMilliseconds) {
    const params = {
      ownerId: 'orga_0000',
      since: dateRange.since,
      until: dateRange.until ?? undefined,
      throttleElements: this._throttle?.elements ?? throttleElements,
      throttlePerInMilliseconds: this._throttle?.per ?? throttlePerInMilliseconds,
    };
    const command =
      this._source === 'app-runtime'
        ? new StreamApplicationRuntimeLogCommand({ ...params, applicationId: 'app_0000' })
        : this._source === 'addon-runtime'
          ? new StreamAddonRuntimeLogCommand({ ...params, addonId: 'addon_0000' })
          : new StreamApplicationAccessLogCommand({ ...params, applicationId: 'app_0000' });
    return getCcApiClientWithOAuth(API_CONFIG).stream(/** @type {any} */ (command), { retry: { maxRetryCount } });
  }

  /** As `cc-logs-app-runtime.smart.js`: synchronous once the instance is known. */
  _convertLog(rawLog) {
    if (this._source === 'app-runtime') {
      return convertApplicationRuntimeLog(rawLog, this._instances.get(rawLog.instanceId));
    }
    return this._source === 'addon-runtime' ? convertAddonRuntimeLog(rawLog) : convertApplicationAccessLog(rawLog);
  }

  _appendLogs(logs) {
    super._appendLogs(logs);
    appended += logs.length;
    if (this._sink === undefined) {
      this._component.appendLogs(logs);
    } else {
      this._sink(logs);
    }
  }

  _updateStreamState(state) {
    super._updateStreamState(state);
    if (state.type === 'error') {
      console.error('stream error', state);
    }
    if (state.type === 'paused' && state.reason === 'overflow') {
      queueMicrotask(() => this.acceptOverflow());
    }
  }
}

/**
 * Where the logs go, instead of `cc-logs` (`sink` parameter), to tell the garbage of the stream from the cost of
 * keeping the logs: `none` drops them, the others keep the last `limit` logs as `cc-logs` would, but render nothing.
 *
 * @type {Record<string, (limit: number) => (logs: Array<Log>) => void>}
 */
const SINKS = {
  none: () => () => undefined,
  // An array of log objects, front-trimmed: the model of `LogsController`.
  objects: (limit) => {
    const kept = [];
    return (logs) => {
      kept.push(...logs);
      if (kept.length > limit) {
        kept.splice(0, kept.length - limit);
      }
    };
  },
  // Columns in rings: the date in a `Float64Array`, the message and the (shared) metadata in arrays.
  columnar: (limit) => {
    const dates = new Float64Array(limit);
    const messages = new Array(limit).fill('');
    const metadata = new Array(limit).fill(null);
    let next = 0;
    return (logs) => {
      for (const log of logs) {
        dates[next] = Number(log.date);
        messages[next] = log.message;
        metadata[next] = log.metadata;
        next = (next + 1) % limit;
      }
    };
  },
  // Columns in rings, the messages in UTF-8 in a ring of bytes: no string kept per log.
  arena: (limit) => {
    const encoder = new TextEncoder();
    const bytes = new Uint8Array(limit * 160);
    const starts = new Uint32Array(limit);
    const lengths = new Uint32Array(limit);
    const dates = new Float64Array(limit);
    const metadata = new Array(limit).fill(null);
    let next = 0;
    let position = 0;
    return (logs) => {
      for (const log of logs) {
        if (position + log.message.length * 3 > bytes.length) {
          position = 0;
        }
        const { written } = encoder.encodeInto(log.message, bytes.subarray(position));
        starts[next] = position;
        lengths[next] = written;
        dates[next] = Number(log.date);
        metadata[next] = log.metadata;
        position += written;
        next = (next + 1) % limit;
      }
    };
  },
};

/** @type {BenchLogsStream|null} */
let stream = null;
/** @type {CcLogs|null} */
let current = null;

/**
 * The buffer of `LogsStream` (`buffer` parameter): `undefined` keeps its default, a number of milliseconds replaces
 * its timeout, `none` appends every log on its own, as without a buffer. The page is loaded again for every case, so
 * patching the prototype of `Buffer` changes nothing beyond the case.
 *
 * @param {number|'none'|undefined} buffer
 * @return {number|undefined} The timeout to give to `LogsStream`.
 */
function setUpBuffer(buffer) {
  if (buffer === 'none') {
    Buffer.prototype.add = function (item) {
      this._onFlush([item]);
    };
    return undefined;
  }
  if (typeof buffer === 'number') {
    // The smart components create their `LogsStream` without a timeout: they get this one too.
    const add = Buffer.prototype.add;
    Buffer.prototype.add = function (item) {
      this._timeout = buffer;
      add.call(this, item);
    };
  }
  return buffer;
}

/** @type {any} */
let overflowWatcher = null;

/**
 * The real smart component, `cc-logs-app-runtime-beta`, in a `cc-smart-container`, against the mocked API: its
 * `LogsStream`, the state it gives to the component at every flush, and the rendering of the whole component.
 * Returns its `cc-logs` once the stream runs, every log it appends counted.
 *
 * @param {HTMLElement} host
 * @param {number} limit
 * @param {object} dateRangeSelection
 * @return {Promise<CcLogs>}
 */
async function mountSmart(host, limit, dateRangeSelection) {
  await import('../../src/components/cc-logs-app-runtime/cc-logs-app-runtime.smart.js');
  const container = document.createElement('cc-smart-container');
  container.style.display = 'block';
  container.style.height = '100%';
  const app = /** @type {any} */ (document.createElement('cc-logs-app-runtime-beta'));
  app.style.height = '100%';
  app.limit = limit;
  // Counted from the first log on: the stream may start before `cc-logs` is reachable.
  const appendLogs = app.appendLogs.bind(app);
  app.appendLogs = (newLogs) => {
    appended += newLogs.length;
    appendLogs(newLogs);
  };
  container.append(app);
  /** @type {any} */ (container).context = {
    apiConfig: API_CONFIG,
    appId: 'app_0000',
    dateRangeSelection,
    ownerId: 'orga_0000',
  };
  host.append(container);
  smartContainer = container;
  const update = app.update.bind(app);
  app.update = (changedProperties) => {
    renders++;
    update(changedProperties);
  };
  // The overflow is accepted at once, as a user would in a live stream.
  overflowWatcher = setInterval(() => {
    if (app.state?.type === 'loaded' && app.state.streamState.type === 'paused') {
      app.dispatchEvent(new CcLogsLoadingOverflowAcceptEvent());
    }
  }, 100);
  /** @type {CcLogs|undefined} */
  let logs;
  while (logs == null || app.state?.type !== 'loaded') {
    await new Promise((resolve) => setTimeout(resolve, 20));
    logs = app._logsRef?.value;
  }
  return logs;
}

/** @type {HTMLElement|null} */
let smartContainer = null;

/**
 * Mounts `cc-logs` capped at `limit`, fills it, then starts streaming `logsPerSecond`, and lets it run for a few
 * seconds so that the code is optimized before the measure.
 *
 * @param {HTMLElement} host
 * @param {{ source: string, limit: number, rate: number, warmup: number }} params
 */
export async function start(
  host,
  { source, limit, rate: logsPerSecond, warmup, sink = 'cc-logs', historyCount = 0, throttle, buffer, smart = false },
) {
  const bufferTimeout = setUpBuffer(buffer);
  const event = EVENTS[source];
  if (event === undefined) {
    throw new Error(`Unknown source: ${source}`);
  }
  pool = Array.from({ length: POOL_SIZE }, (_, i) => payloadText(source, limit + i));
  mockFetch(event);

  const { addTranslations, setLanguage } = await import('../../src/lib/i18n/i18n.js');
  const en = await import('../../src/translations/translations.en.js');
  addTranslations(en.lang, en.translations);
  setLanguage(en.lang);
  if (smart) {
    if (source !== 'app-runtime') {
      throw new Error('The smart component is measured with app-runtime logs only');
    }
    if (historyCount > 0) {
      history = historyCount;
      const until = new Date();
      current = await mountSmart(host, limit, {
        type: 'custom',
        since: new Date(until.getTime() - 3_600_000).toISOString(),
        until: until.toISOString(),
      });
      return current;
    }
    rate = logsPerSecond;
    current = await mountSmart(host, limit, { type: 'live' });
    // Full up to its limit, as after a while: the logs given directly, as if streamed before.
    const fill = /** @type {any} */ (current);
    const appendLogs = Object.getPrototypeOf(fill).appendLogs.bind(fill);
    for (let from = 0; from < limit; from += 1000) {
      appendLogs(makeLogs(source, from, Math.min(1000, limit - from)));
      await fill.updateComplete;
    }
    await new Promise((resolve) => setTimeout(resolve, warmup));
    return current;
  }
  await import('../../src/components/cc-logs/cc-logs.js');
  const element = /** @type {CcLogs} */ (document.createElement('cc-logs-beta'));
  element.style.height = '100%';
  element.follow = true;
  element.limit = limit;
  host.append(element);
  current = element;
  await element.updateComplete;
  const makeSink = SINKS[sink];
  const append = makeSink === undefined ? (logs) => element.appendLogs(logs) : makeSink(limit);
  if (historyCount > 0) {
    // The load of a past date range into an empty `cc-logs`, from the first log on: no warm-up, as for a user.
    history = historyCount;
    stream = new BenchLogsStream(source, element, makeSink === undefined ? undefined : append, {
      bufferTimeout,
      throttle,
      watermark: limit,
    });
    const until = new Date();
    stream.openLogsStream({ since: new Date(until.getTime() - 3_600_000).toISOString(), until: until.toISOString() });
    return element;
  }
  for (let from = 0; from < limit; from += 1000) {
    append(makeLogs(source, from, Math.min(1000, limit - from)));
    await element.updateComplete;
  }

  rate = logsPerSecond;
  stream = new BenchLogsStream(source, element, makeSink === undefined ? undefined : append, { bufferTimeout });
  // A live stream: no end date.
  stream.openLogsStream({ since: new Date().toISOString() });
  await new Promise((resolve) => setTimeout(resolve, warmup));
  return element;
}

/** Logs the mocked API sent so far, and those appended. */
export function counts() {
  return { appended, renders, sent };
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

/**
 * Types `text` in the message filter of `cc-logs`, one character at a time as `cc-logs-message-filter` does it (no
 * debounce), then clears it: the time from each change of the filter to the frame that shows its result.
 *
 * @param {'loose'|'strict'|'regex'} mode
 * @param {string} text
 * @return {Promise<{ max: number, mean: number, clear: number }>}
 */
export async function typeFilter(mode, text) {
  const element = /** @type {CcLogs} */ (current);
  element.messageFilterMode = mode;
  const times = [];
  for (let i = 1; i <= text.length; i++) {
    await nextFrame();
    const start = performance.now();
    element.messageFilter = text.slice(0, i);
    await element.updateComplete;
    await nextFrame();
    times.push(performance.now() - start);
  }
  await nextFrame();
  const start = performance.now();
  element.messageFilter = null;
  await element.updateComplete;
  await nextFrame();
  const clear = performance.now() - start;
  return { clear, max: Math.max(...times), mean: times.reduce((sum, time) => sum + time, 0) / times.length };
}

export function stop() {
  clearInterval(overflowWatcher);
  smartContainer?.remove();
  stream?.stop();
  rate = 0;
}
