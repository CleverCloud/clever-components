import { CommunicationsChannelCode } from '../cc-communications-dashboard/cc-communications-dashboard.types.js';

export type CommunicationsUsagePeriod = 'day' | 'week' | 'month';

export type CommunicationsUsageState =
  | CommunicationsUsageStateLoading
  | CommunicationsUsageStateError
  | CommunicationsUsageStateLoaded
  | CommunicationsUsageStateReloading;

export interface CommunicationsUsageStateLoading {
  type: 'loading';
  /** The period selected in the period choice. */
  period: CommunicationsUsagePeriod;
}

export interface CommunicationsUsageStateError {
  type: 'error';
  /** The period selected in the period choice. */
  period: CommunicationsUsagePeriod;
}

export interface CommunicationsUsageStateLoaded {
  type: 'loaded';
  /** The period selected in the period choice, the one the usage was loaded for. */
  period: CommunicationsUsagePeriod;
  usage: CommunicationsUsage;
}

/** A new period was selected: the figures of the previous one stay displayed until the new ones arrive. */
export interface CommunicationsUsageStateReloading {
  type: 'reloading';
  /** The period selected in the period choice, the one being loaded. */
  period: CommunicationsUsagePeriod;
  /** The usage of the previous period. */
  usage: CommunicationsUsage;
}

export interface CommunicationsUsage {
  /** The period the figures are about. */
  period: CommunicationsUsagePeriod;
  /** RFC 3339 date, the start of the first bucket. */
  from: string;
  /** RFC 3339 date, now. */
  to: string;
  /** The ten quotas of the resource. */
  quotas: Array<CommunicationsQuota>;
  /** Totals over the period, one entry per channel. */
  channels: Array<CommunicationsChannelUsage>;
  /** Contiguous buckets, oldest first, zeros included. One hour each for `day`, one UTC day each otherwise. */
  buckets: Array<CommunicationsUsageBucket>;
}

export type CommunicationsQuotaCode =
  | 'emailsPerHour'
  | 'emailsPerDay'
  | 'webhooksPerHour'
  | 'webhooksPerDay'
  | 'chatsPerHour'
  | 'chatsPerDay'
  | 'sendsPerHour'
  | 'sendsPerDay'
  | 'updatesPerHour'
  | 'campaignsPerDay';

export interface CommunicationsQuota {
  quota: CommunicationsQuotaCode;
  /** Rolling window: the last hour or the last 24 hours. */
  window: 'hour' | 'day';
  used: number;
  /** May be `0`. `used` may exceed it when the limit was lowered since. */
  limit: number;
}

export interface CommunicationsChannelUsage {
  channel: CommunicationsChannelCode;
  sent: number;
  failed: number;
}

export interface CommunicationsUsageBucket {
  /** RFC 3339 date, the start of the bucket. */
  from: string;
  channels: Array<CommunicationsChannelUsage>;
}

/** How full a quota is: `warning` from 80 %, `error` from 100 % (or as soon as something is used with a limit of 0). */
export type CommunicationsQuotaLevel = 'ok' | 'warning' | 'error';
