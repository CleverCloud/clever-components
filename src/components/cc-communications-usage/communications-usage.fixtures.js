/**
 * @import { CommunicationsQuota, CommunicationsUsage, CommunicationsUsagePeriod } from './cc-communications-usage.types.js'
 * @import { CommunicationsChannelCode } from '../cc-communications-dashboard/cc-communications-dashboard.types.js'
 */

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const NOW = Date.parse('2026-12-29T09:12:00Z');

/** Rough share of the traffic of each channel. */
const CHANNEL_WEIGHTS = /** @type {Array<[CommunicationsChannelCode, number]>} */ ([
  ['email', 6],
  ['webhook', 2],
  ['chat', 1],
  ['console_notification', 3],
  ['notice', 1],
]);

/** @type {Array<CommunicationsQuota>} */
export const QUOTAS = [
  { quota: 'emailsPerHour', window: 'hour', used: 12, limit: 2000 },
  { quota: 'emailsPerDay', window: 'day', used: 130, limit: 20000 },
  { quota: 'webhooksPerHour', window: 'hour', used: 4, limit: 1000 },
  { quota: 'webhooksPerDay', window: 'day', used: 40, limit: 10000 },
  { quota: 'chatsPerHour', window: 'hour', used: 0, limit: 500 },
  { quota: 'chatsPerDay', window: 'day', used: 12, limit: 5000 },
  { quota: 'sendsPerHour', window: 'hour', used: 2, limit: 600 },
  { quota: 'sendsPerDay', window: 'day', used: 15, limit: 6000 },
  { quota: 'updatesPerHour', window: 'hour', used: 1, limit: 300 },
  { quota: 'campaignsPerDay', window: 'day', used: 1, limit: 50 },
];

/**
 * Replaces some quotas of the default ones.
 *
 * @param {Partial<Record<CommunicationsQuota['quota'], [number, number]>>} changes The `[used, limit]` of the quotas to change.
 * @returns {Array<CommunicationsQuota>}
 */
export function changeQuotas(changes) {
  return QUOTAS.map((quota) => {
    const change = changes[quota.quota];
    return change == null ? quota : { ...quota, used: change[0], limit: change[1] };
  });
}

/**
 * Creates a usage as the API answers it: contiguous buckets, oldest first, zeros included.
 *
 * @param {CommunicationsUsagePeriod} period
 * @param {{ quotas?: Array<CommunicationsQuota>, empty?: boolean }} [options]
 * @returns {CommunicationsUsage}
 */
export function createUsage(period, { quotas = QUOTAS, empty = false } = {}) {
  const bucketCount = period === 'day' ? 24 : period === 'week' ? 7 : 30;
  const bucketDuration = period === 'day' ? HOUR_MS : DAY_MS;
  // The last bucket is still running: an hour (or a UTC day) that started before now
  const lastBucketStart = Math.floor(NOW / bucketDuration) * bucketDuration;

  const buckets = Array.from({ length: bucketCount }, (_, index) => {
    const from = new Date(lastBucketStart - (bucketCount - 1 - index) * bucketDuration).toISOString();
    const channels = CHANNEL_WEIGHTS.map(([channel, weight]) => {
      // Some deterministic ups and downs, with quiet buckets
      const wave = Math.abs(Math.sin((index + 1) * weight));
      const sent = empty ? 0 : Math.round(wave * weight * (period === 'day' ? 5 : 60));
      const failed = empty || channel !== 'email' ? 0 : index % 5 === 3 ? Math.round(sent / 4) : 0;
      return { channel, sent, failed };
    });
    return { from, channels };
  });

  return {
    period,
    from: buckets[0].from,
    to: new Date(NOW).toISOString(),
    quotas,
    channels: CHANNEL_WEIGHTS.map(([channel]) => ({
      channel,
      sent: buckets.reduce((total, bucket) => total + bucket.channels.find((c) => c.channel === channel).sent, 0),
      failed: buckets.reduce((total, bucket) => total + bucket.channels.find((c) => c.channel === channel).failed, 0),
    })),
    buckets,
  };
}
