import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type KmsDashboardHeaderState =
  | KmsDashboardHeaderStateLoading
  | KmsDashboardHeaderStateError
  | KmsDashboardHeaderStateLoaded;

export interface KmsDashboardHeaderStateLoading {
  type: 'loading';
}

export interface KmsDashboardHeaderStateError {
  type: 'error';
}

export interface KmsDashboardHeaderStateLoaded extends KmsHeader {
  type: 'loaded';
}

export interface KmsHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  productStatus?: string;
}

export type KmsDashboardInfoState =
  | KmsDashboardInfoStateLoading
  | KmsDashboardInfoStateError
  | KmsDashboardInfoStateLoaded;

export interface KmsDashboardInfoStateLoading {
  type: 'loading';
}

export interface KmsDashboardInfoStateError {
  type: 'error';
}

export interface KmsDashboardInfoStateLoaded extends KmsInfo {
  type: 'loaded';
}

export interface KmsInfo {
  creationDate: string;
  planName: string;
}
