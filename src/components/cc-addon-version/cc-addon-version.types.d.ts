export type AddonVersionState =
  | AddonVersionStateUpToDate
  | AddonVersionStateRequestingUpdate
  | AddonVersionStateUpdateAvailable;

export interface AddonVersionStateUpToDate extends AddonVersion {
  type: 'up-to-date';
}

export interface AddonVersionStateRequestingUpdate extends AddonVersion {
  type: 'requesting-update';
  available: Array<string>;
  changelogLink: string;
}

export interface AddonVersionStateUpdateAvailable extends AddonVersion {
  type: 'update-available';
  available: Array<string>;
  changelogLink: string;
}

export type AddonVersion = {
  installed: string;
  latest: string;
};
