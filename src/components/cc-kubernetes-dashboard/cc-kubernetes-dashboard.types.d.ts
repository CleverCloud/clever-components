import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js';
import { DeploymentStatus } from '../cc-addon-header/cc-addon-header.types.js';

export type KubernetesDashboardHeaderState =
  | { type: 'loading' }
  | { type: 'error' }
  | KubernetesDashboardHeaderStateLoaded;

export interface KubernetesDashboardHeaderStateLoaded {
  type: 'loaded';
  id: string;
  name: string;
  zone: Zone;
  productStatus?: string;
  deploymentStatus: DeploymentStatus;
  kubeconfigUrl: string;
}

export type KubernetesDashboardInfoState =
  | { type: 'loading' }
  | { type: 'error' }
  | { type: 'loaded'; version: string; creationDate: string };

export type KubernetesDashboardDangerZoneState =
  | { type: 'loading' }
  | { type: 'error' }
  | { type: 'loaded'; id: string; name: string }
  | { type: 'deleting'; id: string; name: string }
  | { type: 'deleted' };
