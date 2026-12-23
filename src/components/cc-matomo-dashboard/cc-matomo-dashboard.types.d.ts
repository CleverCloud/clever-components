import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { AddonVersionState } from '../cc-addon-version/cc-addon-version.types.js';

export type MatomoDashboardHeaderState =
  | MatomoDashboardHeaderStateLoading
  | MatomoDashboardHeaderStateError
  | MatomoDashboardHeaderStateLoaded
  | MatomoDashboardHeaderStateRestarting
  | MatomoDashboardHeaderStateRebuilding;

export interface MatomoDashboardHeaderStateLoading {
  type: 'loading';
}

export interface MatomoDashboardHeaderStateError {
  type: 'error';
}

export interface MatomoDashboardHeaderStateLoaded extends MatomoHeader {
  type: 'loaded';
}

export interface MatomoDashboardHeaderStateRestarting extends MatomoHeader {
  type: 'restarting';
}

export interface MatomoDashboardHeaderStateRebuilding extends MatomoHeader {
  type: 'rebuilding';
}

export interface MatomoHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  accessUrl: string;
  logsUrl: string;
  productStatus?: string;
}

export type MatomoDashboardInfoState =
  | MatomoDashboardInfoStateLoading
  | MatomoDashboardInfoStateError
  | MatomoDashboardInfoStateLoaded;

export interface MatomoDashboardInfoStateLoading {
  type: 'loading';
}

export interface MatomoDashboardInfoStateError {
  type: 'error';
}

export interface MatomoDashboardInfoStateLoaded extends MatomoInfo {
  type: 'loaded';
}

export interface MatomoInfo {
  version: AddonVersionState;
  creationDate: string;
  grafanaUrl: string | null;
  scalabilityUrl: string;
  phpAppUrl: string;
  mysqlUrl: string;
  redisUrl: string | null;
  materiaKvUrl: string | null;
}
