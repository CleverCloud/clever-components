import type { LogsStream } from '@clevercloud/client/cc-api-commands/log/abstract-logs-stream-command.js';

export interface AbstractLog {
  /** A `Date` or a timestamp in milliseconds. */
  date: Date | number;
}

export type LogsSse<T> = LogsStream<T>;

export type LogsStreamState =
  | LogsStreamStateIdle
  | LogsStreamStateConnecting
  | LogsStreamStateWaitingForFirstLog
  | LogsStreamStateError
  | LogsStreamStateRunning
  | LogsStreamStateRetrying
  | LogsStreamStateCompleted
  | LogsStreamStatePaused;

export interface LogsStreamStateIdle {
  type: 'idle';
}

export interface LogsStreamStateConnecting {
  type: 'connecting';
}

export interface LogsStreamStateWaitingForFirstLog {
  type: 'waitingForFirstLog';
}

export interface LogsStreamStateRunning {
  type: 'running';
  progress: LogsProgressValue;
  overflowing: boolean;
}

export interface LogsStreamStateRetrying {
  type: 'retrying';
  retryCount: number;
  maxRetryCount: number;
  progress: LogsProgressValue;
  overflowing: boolean;
}

export type LogsStreamStatePaused = LogsStreamStatePausedByOverflow | LogsStreamStatePausedByUser;

export interface LogsStreamStatePausedByOverflow {
  type: 'paused';
  reason: 'overflow';
  progress: LogsProgressValue;
}

export interface LogsStreamStatePausedByUser {
  type: 'paused';
  reason: 'user';
  progress: LogsProgressValue;
  overflowing: boolean;
}

export interface LogsStreamStateCompleted {
  type: 'completed';
  progress: LogsProgressValue;
  overflowing: boolean;
}

export interface LogsStreamStateError {
  type: 'error';
}

export interface LogsProgressValue {
  value: number;
  percent?: number;
}
