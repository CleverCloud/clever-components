export type MateriaTsTokenListState =
  | MateriaTsTokenListStateLoading
  | MateriaTsTokenListStateError
  | MateriaTsTokenListStateLoaded
  | MateriaTsTokenListStateUpdatingRenewalPeriod;

export interface MateriaTsTokenListStateLoading {
  type: 'loading';
}

export interface MateriaTsTokenListStateError {
  type: 'error';
}

export interface MateriaTsTokenListStateLoaded extends MateriaTsManagedToken {
  type: 'loaded';
  additionalTokens: Array<MateriaTsAdditionalTokenState>;
}

export interface MateriaTsTokenListStateUpdatingRenewalPeriod extends MateriaTsManagedToken {
  type: 'updating-renewal-period';
  additionalTokens: Array<MateriaTsAdditionalTokenState>;
}

export interface MateriaTsManagedToken {
  readToken: string;
  writeToken: string;
  /** ISO date of the last renewal. Omit it if the tokens have never been renewed. */
  lastRenewalDate?: string;
  /** ISO date of the next renewal. Omit it if the tokens never expire. */
  nextRenewalDate?: string;
  /** How long before they expire the tokens are renewed, in days. */
  renewalPeriod: number;
  /** Shortest renewal period users can set, in days. */
  minRenewalPeriod: number;
  /** Longest renewal period users can set, in days. */
  maxRenewalPeriod: number;
}

export type MateriaTsAdditionalTokenState =
  | MateriaTsAdditionalTokenStateIdle
  | MateriaTsAdditionalTokenStateRevoking
  | MateriaTsAdditionalTokenStateUpdatingTags;

export interface MateriaTsAdditionalTokenStateIdle extends MateriaTsAdditionalToken {
  type: 'idle';
}

export interface MateriaTsAdditionalTokenStateRevoking extends MateriaTsAdditionalToken {
  type: 'revoking';
}

export interface MateriaTsAdditionalTokenStateUpdatingTags extends MateriaTsAdditionalToken {
  type: 'updating-tags';
}

export interface MateriaTsTokenTagsUpdate {
  tokenId: string;
  /** The new tags, replacing the previous ones. */
  tags: Array<string>;
}

export interface MateriaTsAdditionalToken {
  id: string;
  /** Whether the token reads series or writes them. */
  kind: 'READ' | 'WRITE';
  name: string;
  description?: string;
  tags: Array<string>;
  /** Warp 10 labels: a read token only reads the series carrying all of them, a write token sets them. */
  labels: Record<string, string>;
  /** Whether the token can be used. A token both revoked and expired is `EXPIRED`. */
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  /** ISO date of the creation. */
  creationDate: string;
  /** ISO date of the expiration. */
  expirationDate: string;
  /** The token itself, to send to Warp 10. */
  token: string;
}
