import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type ConfigProviderDashboardHeaderState =
  | ConfigProviderDashboardHeaderStateLoading
  | ConfigProviderDashboardHeaderStateError
  | ConfigProviderDashboardHeaderStateLoaded;

export interface ConfigProviderDashboardHeaderStateLoading {
  type: 'loading';
}

export interface ConfigProviderDashboardHeaderStateError {
  type: 'error';
}

export interface ConfigProviderDashboardHeaderStateLoaded extends ConfigProviderHeader {
  type: 'loaded';
}

export interface ConfigProviderHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
}
