import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { FormattedFeature } from '../common.types.js';

export type MysqlDashboardHeaderState =
  | MysqlDashboardHeaderStateLoading
  | MysqlDashboardHeaderStateError
  | MysqlDashboardHeaderStateLoaded;

export interface MysqlDashboardHeaderStateLoading {
  type: 'loading';
}

export interface MysqlDashboardHeaderStateError {
  type: 'error';
}

export interface MysqlDashboardHeaderStateLoaded extends MysqlHeader {
  type: 'loaded';
}

export interface MysqlHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
}

export type MysqlDashboardInfoState =
  | MysqlDashboardInfoStateLoading
  | MysqlDashboardInfoStateError
  | MysqlDashboardInfoStateLoaded;

export interface MysqlDashboardInfoStateLoading {
  type: 'loading';
}

export interface MysqlDashboardInfoStateError {
  type: 'error';
}

export interface MysqlDashboardInfoStateLoaded extends MysqlInfo {
  type: 'loaded';
}

export interface MysqlInfo {
  version: string;
  creationDate: string;
  planName: string;
  /** CPU, memory, connection limit and maximum database size of the plan. Some plans do not have all of them. */
  planFeatures: FormattedFeature[];
  /** Absent when the API does not list the encryption feature for this add-on. */
  encryption?: boolean;
}
