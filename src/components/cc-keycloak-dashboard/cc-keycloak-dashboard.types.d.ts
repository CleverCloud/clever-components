import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js';
import {
  AddonCredentialNgDisabled,
  AddonCredentialNgDisabling,
  AddonCredentialNgEnabled,
  AddonCredentialNgEnabling,
} from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js';
import { AddonVersionState } from '../cc-addon-version/cc-addon-version.types.js';

// -- HEADER

export type KeycloakDashboardHeaderState =
  | KeycloakDashboardHeaderStateLoading
  | KeycloakDashboardHeaderStateError
  | KeycloakDashboardHeaderStateLoaded
  | KeycloakDashboardHeaderStateRestarting
  | KeycloakDashboardHeaderStateRebuilding;

export interface KeycloakDashboardHeaderStateLoading {
  type: 'loading';
}

export interface KeycloakDashboardHeaderStateError {
  type: 'error';
}

export interface KeycloakDashboardHeaderStateLoaded extends KeycloakHeader {
  type: 'loaded';
}

export interface KeycloakDashboardHeaderStateRestarting extends KeycloakHeader {
  type: 'restarting';
}

export interface KeycloakDashboardHeaderStateRebuilding extends KeycloakHeader {
  type: 'rebuilding';
}

export interface KeycloakHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  accessUrl: string;
  logsUrl: string;
  productStatus?: string;
}

// -- INFO

export type KeycloakDashboardInfoState =
  | KeycloakDashboardInfoStateLoading
  | KeycloakDashboardInfoStateError
  | KeycloakDashboardInfoStateLoaded;

export interface KeycloakDashboardInfoStateLoading {
  type: 'loading';
}

export interface KeycloakDashboardInfoStateError {
  type: 'error';
}

export interface KeycloakDashboardInfoStateLoaded extends KeycloakInfo {
  type: 'loaded';
}

export interface KeycloakInfo {
  version: AddonVersionState;
  creationDate: string;
  // `null` when Grafana is disabled
  grafanaUrl: string | null;
  // `null` when the API does not provide it
  monthlyActiveUsers: number | null;
  javaAppUrl: string;
  postgresqlUrl: string;
  fsBucketUrl: string;
}

// -- CREDENTIALS

export type KeycloakDashboardCredentialsState =
  | KeycloakDashboardCredentialsStateLoading
  | KeycloakDashboardCredentialsStateError
  | KeycloakDashboardCredentialsStateLoaded;

export interface KeycloakDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface KeycloakDashboardCredentialsStateError {
  type: 'error';
}

export interface KeycloakDashboardCredentialsStateLoaded extends KeycloakCredentials {
  type: 'loaded';
}

export interface KeycloakCredentials {
  initialUser: string;
  initialPassword: string;
  networkGroup: KeycloakNetworkGroup;
}

export type KeycloakNetworkGroup =
  | AddonCredentialNgDisabled
  | AddonCredentialNgEnabling
  | AddonCredentialNgEnabled
  | AddonCredentialNgDisabling;

// -- ADMIN

// The administration block is the same for every add-on
export type KeycloakDashboardAdminState = AddonAdminState;
