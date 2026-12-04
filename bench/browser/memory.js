/**
 * The logs of the `memory` scenario, through the same path as in the console: the JSON text of an SSE message,
 * `JSON.parse`, the reshaping of the stream command of `@clevercloud/client`, then the conversion of the smart
 * component, the one `cc-logs` receives.
 *
 * @import { Log } from '../../src/components/cc-logs/cc-logs.types.js'
 */

import {
  transformAddonRuntimeLog,
  transformApplicationAccessLog,
  transformApplicationRuntimeLog,
} from '@clevercloud/client/cc-api-commands/log/log-transform.js';
import { convertLog as convertAddonRuntimeLog } from '../../src/components/cc-logs-addon-runtime/convert-log.js';
import { convertLog as convertApplicationAccessLog } from '../../src/components/cc-logs-app-access/convert-log.js';
import { convertLog as convertApplicationRuntimeLog } from '../../src/components/cc-logs-app-runtime/convert-log.js';
import { createDeployment, createInstance } from '../../src/stories/fixtures/logs-instance.js';

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor'.split(' ');
const CITIES = ['Paris', 'Nantes', 'Montréal', 'Berlin', 'Lyon', 'London', 'Madrid', 'Roma', 'Tokyo', 'Toronto'];
const COUNTRIES = ['fr', 'fr', 'ca', 'de', 'fr', 'gb', 'es', 'it', 'jp', 'ca'];
const PATHS = ['/', '/api/users', '/api/orders', '/static/app.js', '/static/style.css', '/health', '/login'];
const STATUSES = [200, 200, 200, 304, 404, 500];

/** The instances of an application, as `cc-logs-app-runtime` knows them. */
const DEPLOYMENT = createDeployment('SUCCEEDED', 2);
export const INSTANCES = Array.from({ length: 3 }, (_, i) => createInstance(DEPLOYMENT, i, 'RUN', 'UP', `Parrot ${i}`));

/**
 * The message of a log: 4 to 33 words, about 100 characters on average, one in ten with a character outside
 * Latin-1, which makes V8 store the whole string with two bytes per character.
 *
 * @param {number} id
 */
function message(id) {
  const words = 4 + ((id * 7919) % 30);
  const parts = [`[${id}]`];
  for (let i = 0; i < words; i++) {
    parts.push(WORDS[(id + i * 31) % WORDS.length] ?? '');
  }
  if (id % 10 === 0) {
    parts.push('✓');
  }
  return parts.join(' ');
}

/**
 * An id like those of the API, `ledger:entry:partition`.
 *
 * @param {number} id
 */
function logId(id) {
  return `${1_000_000 + Math.floor(id / 100)}:${id % 100}:0`;
}

/** @param {number} id */
function date(id) {
  return new Date(1_700_000_000_000 + id * 37).toISOString();
}

/** @type {Record<string, (id: number) => object>} The payload of an SSE message, before the stream command. */
const PAYLOADS = {
  'addon-runtime': (id) => ({
    date: date(id),
    facility: 'daemon',
    hostname: 'host-1',
    id: logId(id),
    instanceId: INSTANCES[id % INSTANCES.length].id,
    message: message(id),
    pid: 42,
    region: 'EU',
    resourceId: 'addon_0000',
    service: 'postgresql',
    severity: 'info',
    zone: 'par',
  }),
  'app-access': (id) => ({
    applicationId: 'app_0000',
    bytesIn: 512,
    bytesOut: 2048 + (id % 4096),
    date: date(id),
    destination: {
      city: 'Paris',
      countryCode: 'fr',
      geoLocation: { latitude: 48.8, longitude: 2.3 },
      ip: '1.2.3.4',
      port: 443,
    },
    http: {
      request: {
        host: 'example.com',
        method: id % 5 === 0 ? 'POST' : 'GET',
        path: PATHS[id % PATHS.length],
        scheme: 'https',
      },
      response: { statusCode: STATUSES[id % STATUSES.length], time: 12 },
    },
    id: logId(id),
    instanceId: INSTANCES[id % INSTANCES.length].id,
    requestId: `req-${id}`,
    source: {
      city: CITIES[id % CITIES.length],
      countryCode: COUNTRIES[id % COUNTRIES.length],
      geoLocation: { latitude: 48.8, longitude: 2.3 },
      ip: `10.0.${Math.floor((id % 500) / 250)}.${id % 250}`,
      port: 50_000 + (id % 1000),
    },
    zone: 'par',
  }),
  'app-runtime': (id) => ({
    applicationId: 'app_0000',
    commitId: '0123456789abcdef',
    date: date(id),
    deploymentId: 'deployment_0000',
    facility: 'daemon',
    id: logId(id),
    instanceId: INSTANCES[id % INSTANCES.length].id,
    message: message(id),
    pid: 42,
    priority: 30,
    region: 'EU',
    service: 'bas',
    severity: 'info',
    version: '1',
    zone: 'par',
  }),
};

/** @type {Record<string, (raw: any) => Log|null>} From the JSON text of an SSE message to a log for `cc-logs`. */
const CONVERTERS = {
  'addon-runtime': (raw) => convertAddonRuntimeLog(transformAddonRuntimeLog(raw)),
  'app-access': (raw) => convertApplicationAccessLog(transformApplicationAccessLog(raw)),
  'app-runtime': (raw) => {
    const log = transformApplicationRuntimeLog(raw);
    return convertApplicationRuntimeLog(
      log,
      INSTANCES.find((instance) => instance.id === log.instanceId),
    );
  },
};

export const SOURCES = Object.keys(PAYLOADS);

/**
 * The JSON text of the SSE message of a log, as the API sends it.
 *
 * @param {string} source
 * @param {number} id
 * @return {string}
 */
export function payloadText(source, id) {
  const payload = PAYLOADS[source];
  if (payload === undefined) {
    throw new Error(`Unknown source: ${source}`);
  }
  return JSON.stringify(payload(id));
}

/**
 * The logs from `from` to `from + count - 1`, as the smart component of `source` gives them to `cc-logs`.
 *
 * @param {string} source
 * @param {number} from
 * @param {number} count
 * @return {Array<Log>}
 */
export function makeLogs(source, from, count) {
  const payload = PAYLOADS[source];
  const convert = CONVERTERS[source];
  if (payload === undefined || convert === undefined) {
    throw new Error(`Unknown source: ${source}`);
  }
  const logs = [];
  for (let id = from; id < from + count; id++) {
    // The text of the SSE message, parsed: fresh strings, as in the console.
    const log = convert(JSON.parse(JSON.stringify(payload(id))));
    if (log != null) {
      logs.push(log);
    }
  }
  return logs;
}
