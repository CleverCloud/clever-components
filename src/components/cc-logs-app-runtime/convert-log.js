/**
 * @import { Log, Metadata } from '../cc-logs/cc-logs.types.js'
 * @import { Instance, GhostInstance } from '../cc-logs-instances/cc-logs-instances.types.js'
 * @import { ApplicationRuntimeLog } from '@clevercloud/client/cc-api-commands/log/log.types.js'
 */

/**
 * The metadata of the logs of each instance. All the logs of an instance share the same array: `cc-logs` only reads
 * it, and a copy per log would cost more than the rest of the log, its message aside.
 *
 * @type {WeakMap<Instance|GhostInstance, Array<Metadata>>}
 */
const METADATA_BY_INSTANCE = new WeakMap();

/**
 * @param {Instance|GhostInstance} instance
 * @return {Array<Metadata>}
 */
function getInstanceMetadata(instance) {
  let metadata = METADATA_BY_INSTANCE.get(instance);
  if (metadata == null) {
    // Frozen: shared by many logs, a change would show on all of them.
    metadata = /** @type {Array<Metadata>} */ (
      Object.freeze([
        Object.freeze({ name: 'instance', value: instance.ghost === true ? '?' : instance.name }),
        Object.freeze({ name: 'instanceId', value: instance.id }),
      ])
    );
    METADATA_BY_INSTANCE.set(instance, metadata);
  }
  return metadata;
}

/**
 * Converts a log of the stream command into a log for `cc-logs`.
 *
 * @param {ApplicationRuntimeLog} rawLog Log coming from the API (already reshaped by the stream command)
 * @param {Instance|GhostInstance} instance The instance that emitted the log
 * @return {Log}
 */
export function convertLog(rawLog, instance) {
  return {
    // A timestamp: lighter than a `Date`.
    date: Date.parse(rawLog.date),
    message: rawLog.message,
    metadata: getInstanceMetadata(instance),
  };
}
