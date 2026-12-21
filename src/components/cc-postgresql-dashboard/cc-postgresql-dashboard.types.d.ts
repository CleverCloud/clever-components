import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { FormattedFeature } from '../common.types.js';

export type PostgresqlDashboardHeaderState =
  | PostgresqlDashboardHeaderStateLoading
  | PostgresqlDashboardHeaderStateError
  | PostgresqlDashboardHeaderStateLoaded;

export interface PostgresqlDashboardHeaderStateLoading {
  type: 'loading';
}

export interface PostgresqlDashboardHeaderStateError {
  type: 'error';
}

export interface PostgresqlDashboardHeaderStateLoaded extends PostgresqlHeader {
  type: 'loaded';
}

export interface PostgresqlHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
}

export type PostgresqlDashboardInfoState =
  | PostgresqlDashboardInfoStateLoading
  | PostgresqlDashboardInfoStateError
  | PostgresqlDashboardInfoStateLoaded;

export interface PostgresqlDashboardInfoStateLoading {
  type: 'loading';
}

export interface PostgresqlDashboardInfoStateError {
  type: 'error';
}

export interface PostgresqlDashboardInfoStateLoaded extends PostgresqlInfo {
  type: 'loaded';
}

export interface PostgresqlInfo {
  version: string;
  creationDate: string;
  planName: string;
  /** CPU, memory, connection limit and maximum database size of the plan. Some plans do not have all of them. */
  planFeatures: FormattedFeature[];
  /** Absent when the API does not list the encryption feature for this add-on. */
  encryption?: boolean;
}
