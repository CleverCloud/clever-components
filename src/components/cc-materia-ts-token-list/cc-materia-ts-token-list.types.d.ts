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
}

export interface MateriaTsTokenListStateUpdatingRenewalPeriod extends MateriaTsManagedToken {
  type: 'updating-renewal-period';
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
