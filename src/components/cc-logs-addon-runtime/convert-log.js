/**
 * @import { Log } from '../cc-logs/cc-logs.types.js'
 * @import { AddonRuntimeLog } from '@clevercloud/client/cc-api-commands/log/log.types.js'
 */

/**
 * The metadata of every log: add-on logs have none. One array for all, since `cc-logs` only reads it.
 */
const NO_METADATA = /** @type {Array<never>} */ (Object.freeze([]));

/**
 * Converts a log of the stream command into a log for `cc-logs`.
 *
 * @param {AddonRuntimeLog} log Log coming from the API (already reshaped by the stream command)
 * @return {Log}
 */
export function convertLog(log) {
  const { date } = log;

  return {
    // A timestamp: lighter than a `Date`.
    date: Date.parse(date),
    message: log.message,
    metadata: NO_METADATA,
  };
}
