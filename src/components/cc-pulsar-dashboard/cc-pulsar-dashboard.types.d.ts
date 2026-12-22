import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type PulsarDashboardHeaderState =
  | PulsarDashboardHeaderStateLoading
  | PulsarDashboardHeaderStateError
  | PulsarDashboardHeaderStateLoaded;

export interface PulsarDashboardHeaderStateLoading {
  type: 'loading';
}

export interface PulsarDashboardHeaderStateError {
  type: 'error';
}

export interface PulsarDashboardHeaderStateLoaded extends PulsarHeader {
  type: 'loaded';
}

export interface PulsarHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  productStatus?: string;
}

export type PulsarDashboardInfoState =
  | PulsarDashboardInfoStateLoading
  | PulsarDashboardInfoStateError
  | PulsarDashboardInfoStateLoaded;

export interface PulsarDashboardInfoStateLoading {
  type: 'loading';
}

export interface PulsarDashboardInfoStateError {
  type: 'error';
}

export interface PulsarDashboardInfoStateLoaded extends PulsarInfo {
  type: 'loaded';
}

export interface PulsarInfo {
  version: string;
  creationDate: string;
}

export type PulsarDashboardCredentialsState =
  | PulsarDashboardCredentialsStateLoading
  | PulsarDashboardCredentialsStateError
  | PulsarDashboardCredentialsStateLoaded;

export interface PulsarDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface PulsarDashboardCredentialsStateError {
  type: 'error';
}

export interface PulsarDashboardCredentialsStateLoaded extends PulsarCredentials {
  type: 'loaded';
}

export interface PulsarCredentials {
  /** URL of the HTTP admin API. */
  apiUrl: string;
  /** URL of the Pulsar binary protocol, used by the CLI. */
  cliUrl: string;
  /** Formatted as `tenant/namespace`. */
  tenantNamespace: string;
  token: string;
}
