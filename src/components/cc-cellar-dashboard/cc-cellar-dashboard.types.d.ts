import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type CellarDashboardHeaderState =
  | CellarDashboardHeaderStateLoading
  | CellarDashboardHeaderStateError
  | CellarDashboardHeaderStateLoaded;

export interface CellarDashboardHeaderStateLoading {
  type: 'loading';
}

export interface CellarDashboardHeaderStateError {
  type: 'error';
}

export interface CellarDashboardHeaderStateLoaded extends CellarHeader {
  type: 'loaded';
}

export interface CellarHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  /** URL of the Cellar explorer. The link is hidden when there is none. */
  explorerUrl?: string;
}

export type CellarDashboardInfoState =
  | CellarDashboardInfoStateLoading
  | CellarDashboardInfoStateError
  | CellarDashboardInfoStateLoaded;

export interface CellarDashboardInfoStateLoading {
  type: 'loading';
}

export interface CellarDashboardInfoStateError {
  type: 'error';
}

export interface CellarDashboardInfoStateLoaded extends CellarInfo {
  type: 'loaded';
}

export interface CellarInfo {
  creationDate: string;
  bucketCount: number;
  objectCount: number;
  /** In bytes. */
  inboundTraffic: number;
  /** In bytes. */
  outboundTraffic: number;
  /** In bytes. */
  usedSpace: number;
}

export type CellarDashboardCredentialsState =
  | CellarDashboardCredentialsStateLoading
  | CellarDashboardCredentialsStateError
  | CellarDashboardCredentialsStateLoaded
  | CellarDashboardCredentialsStateRenewing;

export interface CellarDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface CellarDashboardCredentialsStateError {
  type: 'error';
}

export interface CellarDashboardCredentialsStateLoaded extends CellarCredentials {
  type: 'loaded';
}

/** The secret is being renewed. */
export interface CellarDashboardCredentialsStateRenewing extends CellarCredentials {
  type: 'renewing';
}

export interface CellarCredentials {
  host: string;
  keyId: string;
  keySecret: string;
  /** Presigned URL of the pre-filled s3cfg file. */
  configFileUrl: string;
}
