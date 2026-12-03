export interface Log {
  /** Not used by `cc-logs`, which tells the logs apart by identity: leave it out to save memory. */
  id?: string;
  /** A timestamp in milliseconds weighs less than a `Date`: about 100 bytes less per log. */
  date: Date | number;
  message: string;
  metadata: Array<Metadata>;
}

export interface Metadata {
  name: string;
  value: string;
}

export type MetadataRenderer = MetadataRenderingProvider | MetadataRendering;

export type MetadataRenderingProvider = (metadata: Metadata) => MetadataRendering;

export interface MetadataRendering {
  hidden?: boolean;
  intent?: MetadataIntent;
  showName?: boolean;
  size?: 'auto' | number;
  strong?: boolean;
  text?: string;
}

export type MetadataIntent = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface MetadataFilter {
  metadata: string;
  value: string;
}

export type LogMessageFilterMode = 'loose' | 'strict' | 'regex';

export interface LogFilter {
  message: LogMessageFilter;
  metadata: Array<MetadataFilter>;
}

export interface LogMessageFilter {
  type: string;
  value: string;
}
