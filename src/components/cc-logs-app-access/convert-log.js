import { MemoryCache } from '../../lib/memory-cache.js';

/**
 * @import { Log, Metadata } from '../cc-logs/cc-logs.types.js'
 * @import { ApplicationAccessLog } from '@clevercloud/client/cc-api-commands/log/log.types.js'
 */

/** Most metadata objects kept per metadata name, such as the last 1,000 distinct IP addresses. */
const METADATA_CACHE_SIZE = 1000;

/**
 * One metadata object per name and value, shared by all the logs that have it: few methods, statuses, countries or
 * cities, and the IP addresses of a client repeat over many requests. `cc-logs` only reads them.
 *
 * @type {Map<string, MemoryCache<string, Metadata>>}
 */
const METADATA_CACHES = new Map();

/**
 * @param {string} name
 * @param {string} value
 * @return {Metadata}
 */
function getMetadata(name, value) {
  let cache = METADATA_CACHES.get(name);
  if (cache == null) {
    // Frozen: shared by many logs, a change would show on all of them.
    cache = new MemoryCache((value) => Object.freeze({ name, value }), METADATA_CACHE_SIZE);
    METADATA_CACHES.set(name, cache);
  }
  return cache.get(value);
}

/**
 * Converts a log of the stream command into a log for `cc-logs`.
 *
 * @param {ApplicationAccessLog} log Log coming from the stream command. Its payload sits in `detail`,
 *   discriminated by `type`.
 * @return {Log|null} `null` for the protocols not handled yet
 */
export function convertLog(log) {
  const { date, source, type, detail } = log;

  if (type !== 'http') {
    // todo: handle TCP and SSH access logs.
    return null;
  }

  return {
    // A timestamp: lighter than a `Date`.
    date: Date.parse(date),
    message: detail.request.path,
    metadata: [
      getMetadata('ip', source.ip),
      getMetadata('country', source.countryCode ?? ''),
      getMetadata('city', source.city ?? ''),
      getMetadata('method', detail.request.method),
      getMetadata('status', String(detail.response.statusCode)),
    ],
  };
}
