import { AddonHeaderBaseProperties } from '../cc-addon-header/cc-addon-header.types.js';

export interface NetworkGroupDashboardHeaderProperties extends Pick<AddonHeaderBaseProperties, 'id' | 'name'> {}

export interface NetworkGroupDashboardInfoProperties {
  description?: string;
  subnet?: string;
  lastIp?: string;
  numberOfMembers?: number;
  numberOfPeers?: number;
}

export type NetworkGroupDashboardState =
  | NetworkGroupDashboardStateLoaded
  | NetworkGroupDashboardStateLoading
  | NetworkGroupDashboardStateDeleting
  | NetworkGroupDashboardStateError;

export interface NetworkGroupDashboardStateLoaded
  extends NetworkGroupDashboardHeaderProperties, NetworkGroupDashboardInfoProperties {
  type: 'loaded';
}

export interface NetworkGroupDashboardStateDeleting
  extends NetworkGroupDashboardHeaderProperties, NetworkGroupDashboardInfoProperties {
  type: 'deleting';
}

export interface NetworkGroupDashboardStateLoading {
  type: 'loading';
}

export interface NetworkGroupDashboardStateError {
  type: 'error';
}
