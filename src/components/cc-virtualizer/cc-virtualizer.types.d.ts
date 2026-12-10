/**
 * Renders an item to an element.
 *
 * `recycled` is the element of the same row when it is updated (an item with the same key, or `refresh()`), or an
 * element of the list that no longer shows any item. Update it and return it to save the creation of a new element,
 * or ignore it.
 */
export type VirtualizerRenderItem<T> = (item: T, index: number, recycled: HTMLElement | undefined) => HTMLElement;

/**
 * Identifies an item across changes of the items: an item with the same key as a previous one is the same row,
 * updated. Keys are compared with `===`.
 */
export type VirtualizerItemKey<T> = (item: T, index: number) => unknown;

/**
 * How the rendered elements are reused when the visible items change:
 * - `item`: an element stays with its item as long as the item is rendered;
 * - `position`: an element stays at its place in the rendered window, and shows the item now there. The DOM gets no
 *   moves when scrolling, which saves WebKit restyling the moved elements, but an element passes from one item to
 *   another: state kept in it (an image, a component's own state) moves with it. The rows holding the focus or the
 *   text selection stay with their item.
 */
export type VirtualizerRecycle = 'item' | 'position';

/** Where an item is aligned in the viewport. */
export type VirtualizerScrollBlock = 'center' | 'end' | 'start';

/** An edge of the list the scroll position can stick to. */
export type VirtualizerPinEdge = 'end' | 'start';

/**
 * What the scroll position sticks to:
 * - `end`: the end of the list, the newest items of a log;
 * - `start`: the start of the list;
 * - an item, aligned in the viewport.
 */
export type VirtualizerPinTarget = VirtualizerPinEdge | { block?: VirtualizerScrollBlock; index: number };

/** A pin, resolved: an edge, or an item and its alignment. */
export type VirtualizerPin = VirtualizerPinEdge | { block: VirtualizerScrollBlock; index: number };

/** The item at the top of the viewport, and its offset from the viewport top. */
export interface VirtualizerAnchor {
  index: number;
  offset: number;
}

export interface VirtualizerRange {
  /** Index of the first visible item. */
  first: number;
  /** Index of the last visible item. */
  last: number;
}
