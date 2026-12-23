import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { AddonVersionState } from '../cc-addon-version/cc-addon-version.types.js';

export type MetabaseDashboardHeaderState =
  | MetabaseDashboardHeaderStateLoading
  | MetabaseDashboardHeaderStateError
  | MetabaseDashboardHeaderStateLoaded
  | MetabaseDashboardHeaderStateRestarting
  | MetabaseDashboardHeaderStateRebuilding;

export interface MetabaseDashboardHeaderStateLoading {
  type: 'loading';
}

export interface MetabaseDashboardHeaderStateError {
  type: 'error';
}

export interface MetabaseDashboardHeaderStateLoaded extends MetabaseHeader {
  type: 'loaded';
}

export interface MetabaseDashboardHeaderStateRestarting extends MetabaseHeader {
  type: 'restarting';
}

export interface MetabaseDashboardHeaderStateRebuilding extends MetabaseHeader {
  type: 'rebuilding';
}

export interface MetabaseHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  accessUrl: string;
  logsUrl: string;
  productStatus?: string;
}

export type MetabaseDashboardInfoState =
  | MetabaseDashboardInfoStateLoading
  | MetabaseDashboardInfoStateError
  | MetabaseDashboardInfoStateLoaded;

export interface MetabaseDashboardInfoStateLoading {
  type: 'loading';
}

export interface MetabaseDashboardInfoStateError {
  type: 'error';
}

export interface MetabaseDashboardInfoStateLoaded extends MetabaseInfo {
  type: 'loaded';
}

export interface MetabaseInfo {
  version: AddonVersionState;
  creationDate: string;
  grafanaUrl: string | null;
  scalabilityUrl: string;
  javaAppUrl: string;
  postgresqlUrl: string | null;
}
