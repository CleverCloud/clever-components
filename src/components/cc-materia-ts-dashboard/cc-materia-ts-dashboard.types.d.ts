import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

// -- HEADER

export type MateriaTsDashboardHeaderState =
  | MateriaTsDashboardHeaderStateLoading
  | MateriaTsDashboardHeaderStateError
  | MateriaTsDashboardHeaderStateLoaded;

export interface MateriaTsDashboardHeaderStateLoading {
  type: 'loading';
}

export interface MateriaTsDashboardHeaderStateError {
  type: 'error';
}

export interface MateriaTsDashboardHeaderStateLoaded extends MateriaTsHeader {
  type: 'loaded';
}

export interface MateriaTsHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  productStatus?: string;
}

// -- INFO

export type MateriaTsDashboardInfoState =
  | MateriaTsDashboardInfoStateLoading
  | MateriaTsDashboardInfoStateError
  | MateriaTsDashboardInfoStateLoaded
  | MateriaTsDashboardInfoStateUpdatingQuota;

export interface MateriaTsDashboardInfoStateLoading {
  type: 'loading';
}

export interface MateriaTsDashboardInfoStateError {
  type: 'error';
}

export interface MateriaTsDashboardInfoStateLoaded extends MateriaTsInfo {
  type: 'loaded';
}

export interface MateriaTsDashboardInfoStateUpdatingQuota extends MateriaTsInfo {
  type: 'updating-quota';
  updatingQuota: MateriaTsQuotaName;
}

export interface MateriaTsInfo {
  // `null` when the API does not know it
  version: string | null;
  creationDate: string;
  // `null` when Grafana is disabled
  grafanaUrl: string | null;
  activeSeries: MateriaTsQuota;
  pointsPerDay: MateriaTsQuota;
}

export type MateriaTsQuotaName = 'activeSeries' | 'pointsPerDay';

export interface MateriaTsQuota {
  // `null` when there is no recent measurement
  used: number | null;
  limit: number;
  // The limits users can choose. `null` when they could not be loaded, the quota cannot be configured in this case
  bounds: MateriaTsQuotaBounds | null;
}

export interface MateriaTsQuotaBounds {
  min: number;
  max: number;
}

export interface MateriaTsQuotaChange {
  quota: MateriaTsQuotaName;
  limit: number;
}

// -- ENDPOINTS

export type MateriaTsDashboardEndpointsState =
  | MateriaTsDashboardEndpointsStateLoading
  | MateriaTsDashboardEndpointsStateError
  | MateriaTsDashboardEndpointsStateLoaded;

export interface MateriaTsDashboardEndpointsStateLoading {
  type: 'loading';
}

export interface MateriaTsDashboardEndpointsStateError {
  type: 'error';
}

export interface MateriaTsDashboardEndpointsStateLoaded {
  type: 'loaded';
  endpoints: MateriaTsEndpoint[];
}

export interface MateriaTsEndpoint {
  // Displayed as is
  name: string;
  url: string;
  documentationUrl: string;
}
