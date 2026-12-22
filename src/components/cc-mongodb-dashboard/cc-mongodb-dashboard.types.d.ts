import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { FormattedFeature } from '../common.types.js';

export type MongodbDashboardHeaderState =
  | MongodbDashboardHeaderStateLoading
  | MongodbDashboardHeaderStateError
  | MongodbDashboardHeaderStateLoaded;

export interface MongodbDashboardHeaderStateLoading {
  type: 'loading';
}

export interface MongodbDashboardHeaderStateError {
  type: 'error';
}

export interface MongodbDashboardHeaderStateLoaded extends MongodbHeader {
  type: 'loaded';
}

export interface MongodbHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
}

export type MongodbDashboardInfoState =
  | MongodbDashboardInfoStateLoading
  | MongodbDashboardInfoStateError
  | MongodbDashboardInfoStateLoaded;

export interface MongodbDashboardInfoStateLoading {
  type: 'loading';
}

export interface MongodbDashboardInfoStateError {
  type: 'error';
}

export interface MongodbDashboardInfoStateLoaded extends MongodbInfo {
  type: 'loaded';
}

export interface MongodbInfo {
  /** `null` when the version is missing from the add-on environment. */
  version: string | null;
  creationDate: string;
  planName: string;
  /** CPU, memory and maximum database size of the plan. Some plans do not have all of them. */
  planFeatures: FormattedFeature[];
}
