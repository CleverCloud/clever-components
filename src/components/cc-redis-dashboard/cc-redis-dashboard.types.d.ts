import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { FormattedFeature } from '../common.types.js';

export type RedisDashboardHeaderState =
  | RedisDashboardHeaderStateLoading
  | RedisDashboardHeaderStateError
  | RedisDashboardHeaderStateLoaded;

export interface RedisDashboardHeaderStateLoading {
  type: 'loading';
}

export interface RedisDashboardHeaderStateError {
  type: 'error';
}

export interface RedisDashboardHeaderStateLoaded extends RedisHeader {
  type: 'loaded';
}

export interface RedisHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  /** `null` when the KV explorer is not available. */
  explorerUrl: string | null;
}

export type RedisDashboardInfoState =
  | RedisDashboardInfoStateLoading
  | RedisDashboardInfoStateError
  | RedisDashboardInfoStateLoaded;

export interface RedisDashboardInfoStateLoading {
  type: 'loading';
}

export interface RedisDashboardInfoStateError {
  type: 'error';
}

export interface RedisDashboardInfoStateLoaded extends RedisInfo {
  type: 'loaded';
}

export interface RedisInfo {
  version: string;
  creationDate: string;
  planName: string;
  /** CPU, maximum database size, connection limit and number of databases of the plan. Some plans do not have all of them. */
  planFeatures: FormattedFeature[];
  /** Absent when the API does not list the encryption feature for this add-on. */
  encryption?: boolean;
}
