import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';

export type CommunicationsDashboardHeaderState =
  | CommunicationsDashboardHeaderStateLoading
  | CommunicationsDashboardHeaderStateError
  | CommunicationsDashboardHeaderStateLoaded;

export interface CommunicationsDashboardHeaderStateLoading {
  type: 'loading';
}

export interface CommunicationsDashboardHeaderStateError {
  type: 'error';
}

export interface CommunicationsDashboardHeaderStateLoaded extends CommunicationsHeader {
  type: 'loaded';
}

export interface CommunicationsHeader {
  id: string;
  name: string;
  providerName: string;
  logoUrl: string;
  zone: Zone;
  productStatus?: string;
}

export type CommunicationsDashboardInfoState =
  | CommunicationsDashboardInfoStateLoading
  | CommunicationsDashboardInfoStateError
  | CommunicationsDashboardInfoStateLoaded;

export interface CommunicationsDashboardInfoStateLoading {
  type: 'loading';
}

export interface CommunicationsDashboardInfoStateError {
  type: 'error';
}

export interface CommunicationsDashboardInfoStateLoaded extends CommunicationsInfo {
  type: 'loaded';
}

export interface CommunicationsInfo {
  /** RFC 3339 date. */
  creationDate: string;
  status: CommunicationsStatus;
  /** Display name of the product that claimed the add-on (its id when it has no name), `null` until one did. */
  product: string | null;
}

export type CommunicationsStatus = 'active' | 'suspended';

export type CommunicationsDashboardCredentialsState =
  | CommunicationsDashboardCredentialsStateLoading
  | CommunicationsDashboardCredentialsStateError
  | CommunicationsDashboardCredentialsStateLoaded;

export interface CommunicationsDashboardCredentialsStateLoading {
  type: 'loading';
}

export interface CommunicationsDashboardCredentialsStateError {
  type: 'error';
}

export interface CommunicationsDashboardCredentialsStateLoaded extends CommunicationsCredentials {
  type: 'loaded';
}

export interface CommunicationsCredentials {
  resourceId: string;
  apiUrl: string;
  /** `null` when no token was issued: the row is then omitted. */
  token: string | null;
}

export type CommunicationsDashboardChannelsState =
  | CommunicationsDashboardChannelsStateLoading
  | CommunicationsDashboardChannelsStateError
  | CommunicationsDashboardChannelsStateLoaded;

export interface CommunicationsDashboardChannelsStateLoading {
  type: 'loading';
}

export interface CommunicationsDashboardChannelsStateError {
  type: 'error';
}

export interface CommunicationsDashboardChannelsStateLoaded {
  type: 'loaded';
  channels: Array<CommunicationsChannel>;
}

export type CommunicationsChannelCode = 'email' | 'webhook' | 'chat' | 'console_notification' | 'notice';

export interface CommunicationsChannel {
  code: CommunicationsChannelCode;
  /** Whether this deployment can deliver the channel now. */
  available: boolean;
  /** Whether the linked product registered a template on the channel, `null` when there is no linked product. */
  usedByProduct: boolean | null;
}

export interface GetCommunicationCommandInput {
  ownerId: string;
  /** The `realId` of the add-on. */
  communicationId: string;
}

/** Response of `GET /tenants/{id}/communications/{communicationId}`. */
export interface CommunicationResponse {
  id: string;
  addonId: string;
  ownerId: string;
  status: 'ACTIVE' | 'SUSPENDED';
  /** Id of the product that claimed the resource, `null` until one did. */
  product: string | null;
  /** Display name of that product, `null` when there is no product or when it has no known name. */
  productName: string | null;
  apiUrl: string;
  /** Whether the resource has a current token, never the token itself. */
  tokenIssued: boolean;
  /** RFC 3339 date. */
  createdAt: string;
  /** Always the five channels, in the same order. */
  channels: Array<{
    channel: CommunicationsChannelCode;
    available: boolean;
    usedByProduct: boolean | null;
  }>;
}
