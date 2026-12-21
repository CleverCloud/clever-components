import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { FormattedFeature } from '../common.types.js';

export type JenkinsDashboardHeaderState =
  | JenkinsDashboardHeaderStateLoading
  | JenkinsDashboardHeaderStateError
  | JenkinsDashboardHeaderStateLoaded;

export interface JenkinsDashboardHeaderStateLoading {
  type: 'loading';
}

export interface JenkinsDashboardHeaderStateError {
  type: 'error';
}

export interface JenkinsDashboardHeaderStateLoaded extends JenkinsHeader {
  type: 'loaded';
}

export interface JenkinsHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  accessUrl: string;
  logsUrl: string;
}

export type JenkinsDashboardInfoState =
  | JenkinsDashboardInfoStateLoading
  | JenkinsDashboardInfoStateError
  | JenkinsDashboardInfoStateLoaded;

export interface JenkinsDashboardInfoStateLoading {
  type: 'loading';
}

export interface JenkinsDashboardInfoStateError {
  type: 'error';
}

export interface JenkinsDashboardInfoStateLoaded extends JenkinsInfo {
  type: 'loaded';
}

export interface JenkinsInfo {
  version: string;
  creationDate: string;
  planName: string;
  /** CPU, memory and disk size of the plan. */
  planFeatures: FormattedFeature[];
  /** Absent when the API does not list the encryption feature for this add-on. */
  encryption?: boolean;
}
