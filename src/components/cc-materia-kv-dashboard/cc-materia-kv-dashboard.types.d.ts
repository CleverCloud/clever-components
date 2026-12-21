import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type MateriaKvDashboardHeaderState =
  | MateriaKvDashboardHeaderStateLoading
  | MateriaKvDashboardHeaderStateError
  | MateriaKvDashboardHeaderStateLoaded;

export interface MateriaKvDashboardHeaderStateLoading {
  type: 'loading';
}

export interface MateriaKvDashboardHeaderStateError {
  type: 'error';
}

export interface MateriaKvDashboardHeaderStateLoaded extends MateriaKvHeader {
  type: 'loaded';
}

export interface MateriaKvHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  /** URL of the KV explorer. */
  explorerUrl: string;
  productStatus?: string;
}

export type MateriaKvDashboardInfoState =
  | MateriaKvDashboardInfoStateLoading
  | MateriaKvDashboardInfoStateError
  | MateriaKvDashboardInfoStateLoaded;

export interface MateriaKvDashboardInfoStateLoading {
  type: 'loading';
}

export interface MateriaKvDashboardInfoStateError {
  type: 'error';
}

export interface MateriaKvDashboardInfoStateLoaded extends MateriaKvInfo {
  type: 'loaded';
}

export interface MateriaKvInfo {
  creationDate: string;
}

export type MateriaKvDashboardCredentialsState =
  | MateriaKvDashboardCredentialsStateLoading
  | MateriaKvDashboardCredentialsStateError
  | MateriaKvDashboardCredentialsStateLoaded;

export interface MateriaKvDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface MateriaKvDashboardCredentialsStateError {
  type: 'error';
}

export interface MateriaKvDashboardCredentialsStateLoaded extends MateriaKvCredentials {
  type: 'loaded';
}

export interface MateriaKvCredentials {
  host: string;
  port: number;
  token: string;
}
