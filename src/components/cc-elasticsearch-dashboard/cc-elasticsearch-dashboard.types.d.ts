import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { FormattedFeature } from '../common.types.js';

export type ElasticsearchDashboardHeaderState =
  | ElasticsearchDashboardHeaderStateLoading
  | ElasticsearchDashboardHeaderStateError
  | ElasticsearchDashboardHeaderStateLoaded;

export interface ElasticsearchDashboardHeaderStateLoading {
  type: 'loading';
}

export interface ElasticsearchDashboardHeaderStateError {
  type: 'error';
}

export interface ElasticsearchDashboardHeaderStateLoaded extends ElasticsearchHeader {
  type: 'loaded';
}

export interface ElasticsearchHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  logsUrl: string;
  /** `null` when APM is not enabled. */
  apmUrl: string | null;
  /** `null` when Kibana is not enabled. */
  kibanaUrl: string | null;
  productStatus?: string;
}

export type ElasticsearchDashboardInfoState =
  | ElasticsearchDashboardInfoStateLoading
  | ElasticsearchDashboardInfoStateError
  | ElasticsearchDashboardInfoStateLoaded;

export interface ElasticsearchDashboardInfoStateLoading {
  type: 'loading';
}

export interface ElasticsearchDashboardInfoStateError {
  type: 'error';
}

export interface ElasticsearchDashboardInfoStateLoaded extends ElasticsearchInfo {
  type: 'loaded';
}

export interface ElasticsearchInfo {
  version: string;
  creationDate: string;
  planName: string;
  /** CPU, memory and disk size of the plan. Some plans do not have all of them. */
  planFeatures: FormattedFeature[];
  /** Absent when the API does not list the encryption feature for this add-on. */
  encryption?: boolean;
  /** `null` when Grafana is disabled. */
  grafanaUrl: string | null;
  /** `null` when APM is not enabled, or when its application is not provisioned yet. */
  apmAppUrl: string | null;
  /** `null` when Kibana is not enabled, or when its application is not provisioned yet. */
  kibanaAppUrl: string | null;
}

export type ElasticsearchDashboardCredentialsState =
  | ElasticsearchDashboardCredentialsStateLoading
  | ElasticsearchDashboardCredentialsStateError
  | ElasticsearchDashboardCredentialsStateLoaded;

export interface ElasticsearchDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface ElasticsearchDashboardCredentialsStateError {
  type: 'error';
}

export interface ElasticsearchDashboardCredentialsStateLoaded extends ElasticsearchCredentials {
  type: 'loaded';
}

export interface ElasticsearchCredentials {
  host: string;
  user: string;
  password: string;
  /** `null` when APM is not enabled. */
  apm: ElasticsearchApmCredentials | null;
  /** `null` when Kibana is not enabled. */
  kibana: ElasticsearchKibanaCredentials | null;
}

export interface ElasticsearchApmCredentials {
  user: string;
  password: string;
  token: string;
}

export interface ElasticsearchKibanaCredentials {
  user: string;
  password: string;
}
