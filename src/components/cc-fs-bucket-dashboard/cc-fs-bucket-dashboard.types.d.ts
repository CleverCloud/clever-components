import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type FsBucketDashboardHeaderState =
  | FsBucketDashboardHeaderStateLoading
  | FsBucketDashboardHeaderStateError
  | FsBucketDashboardHeaderStateLoaded;

export interface FsBucketDashboardHeaderStateLoading {
  type: 'loading';
}

export interface FsBucketDashboardHeaderStateError {
  type: 'error';
}

export interface FsBucketDashboardHeaderStateLoaded extends FsBucketHeader {
  type: 'loaded';
}

export interface FsBucketHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
}

export type FsBucketDashboardInfoState =
  | FsBucketDashboardInfoStateLoading
  | FsBucketDashboardInfoStateError
  | FsBucketDashboardInfoStateLoaded;

export interface FsBucketDashboardInfoStateLoading {
  type: 'loading';
}

export interface FsBucketDashboardInfoStateError {
  type: 'error';
}

export interface FsBucketDashboardInfoStateLoaded extends FsBucketInfo {
  type: 'loaded';
}

export interface FsBucketInfo {
  creationDate: string;
  planName: string;
  /** Missing when the plan does not expose this feature. */
  mounts?: string;
}
