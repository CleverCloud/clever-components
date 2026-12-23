import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import {
  AddonCredentialNgDisabled,
  AddonCredentialNgDisabling,
  AddonCredentialNgEnabled,
  AddonCredentialNgEnabling,
} from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js';
import { AddonVersionState } from '../cc-addon-version/cc-addon-version.types.js';

export type OtoroshiDashboardHeaderState =
  | OtoroshiDashboardHeaderStateLoading
  | OtoroshiDashboardHeaderStateError
  | OtoroshiDashboardHeaderStateLoaded
  | OtoroshiDashboardHeaderStateRestarting
  | OtoroshiDashboardHeaderStateRebuilding;

export interface OtoroshiDashboardHeaderStateLoading {
  type: 'loading';
}

export interface OtoroshiDashboardHeaderStateError {
  type: 'error';
}

export interface OtoroshiDashboardHeaderStateLoaded extends OtoroshiHeader {
  type: 'loaded';
}

export interface OtoroshiDashboardHeaderStateRestarting extends OtoroshiHeader {
  type: 'restarting';
}

export interface OtoroshiDashboardHeaderStateRebuilding extends OtoroshiHeader {
  type: 'rebuilding';
}

export interface OtoroshiHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  accessUrl: string;
  logsUrl: string;
  productStatus?: string;
}

export type OtoroshiDashboardInfoState =
  | OtoroshiDashboardInfoStateLoading
  | OtoroshiDashboardInfoStateError
  | OtoroshiDashboardInfoStateLoaded;

export interface OtoroshiDashboardInfoStateLoading {
  type: 'loading';
}

export interface OtoroshiDashboardInfoStateError {
  type: 'error';
}

export interface OtoroshiDashboardInfoStateLoaded extends OtoroshiInfo {
  type: 'loaded';
}

export interface OtoroshiInfo {
  version: AddonVersionState;
  creationDate: string;
  grafanaUrl: string | null;
  scalabilityUrl: string;
  javaAppUrl: string;
  redisUrl: string;
  cellarUrl: string | null;
  pulsarUrl: string | null;
  elasticsearchUrl: string | null;
  postgresqlUrl: string | null;
}

export type OtoroshiDashboardCredentialsState =
  | OtoroshiDashboardCredentialsStateLoading
  | OtoroshiDashboardCredentialsStateError
  | OtoroshiDashboardCredentialsStateLoaded;

export interface OtoroshiDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface OtoroshiDashboardCredentialsStateError {
  type: 'error';
}

export interface OtoroshiDashboardCredentialsStateLoaded extends OtoroshiCredentials {
  type: 'loaded';
}

export interface OtoroshiCredentials {
  initialUser: string;
  initialPassword: string;
  apiUser: string;
  apiSecret: string;
  apiUrl: string;
  swaggerUrl: string;
  networkGroup: OtoroshiNetworkGroup;
}

export type OtoroshiNetworkGroup =
  | AddonCredentialNgDisabled
  | AddonCredentialNgEnabling
  | AddonCredentialNgEnabled
  | AddonCredentialNgDisabling;
