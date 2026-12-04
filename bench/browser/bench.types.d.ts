/** Types of the benchmark page and its runner. */

export interface Item {
  id: number;
  text: string;
}

export interface Adapter {
  /** Appends items, keeping the end in view when following. */
  push: (items: Item[]) => void;
  /** Selects the element of an item, under `scroller`. Defaults to `.row` (`ROW_CLASS`). */
  rowSelector?: string;
  /** The scrolling element. */
  scroller: HTMLElement;
  /** Resolves once the list is rendered. */
  settled: () => Promise<void>;
}

export type AdapterFactory = (host: HTMLElement, items: Item[], follow: boolean) => Adapter | Promise<Adapter>;

export type Scenario = 'memory' | 'mount' | 'pin' | 'resize' | 'scroll' | 'stream';

export interface MountParams {
  count: number;
  impl: string;
}

/**
 * Streams `2 * limit` logs of a smart component's `source` into `cc-logs` capped at `limit`: the memory kept for
 * `limit` logs.
 */
export interface MemoryParams {
  limit: number;
  source: string;
}

export interface StreamParams {
  /** Milliseconds of streaming. */
  duration: number;
  impl: string;
  /** Items per second. */
  rate: number;
}

export interface ScrollParams {
  count: number;
  frames: number;
  impl: string;
  /** Pixels scrolled per frame. */
  step: number;
}

/**
 * Streams while following the end, scrolls up as a user would, keeps streaming for `duration`
 * milliseconds, then scrolls back to the end.
 */
export interface PinParams {
  duration: number;
  impl: string;
  rate: number;
}

/**
 * Resizes the list on one axis every other frame. Without `rate`, through `count` items scrolled
 * to the middle; with it, while streaming and following the end.
 */
export interface ResizeParams {
  axis: 'height' | 'width';
  count: number;
  frames: number;
  impl: string;
  rate: number;
}

/** A scenario to run, with its parameters. */
export type Run =
  | { params: MemoryParams; scenario: 'memory' }
  | { params: MountParams; scenario: 'mount' }
  | { params: PinParams; scenario: 'pin' }
  | { params: ResizeParams; scenario: 'resize' }
  | { params: ScrollParams; scenario: 'scroll' }
  | { params: StreamParams; scenario: 'stream' };

export type Metrics = Record<string, number>;

export interface BenchApi {
  /** Creates the items, before the memory baseline. */
  prepare: (count: number) => void;
  run: (run: Run) => Promise<Metrics>;
}
