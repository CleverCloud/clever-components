import { CcVirtualizerPinChangeEvent, CcVirtualizerRangeChangeEvent } from './cc-virtualizer.events.js';
import { HeightIndex } from './height-index.js';

/**
 * @import { VirtualizerItemKey, VirtualizerPin, VirtualizerPinEdge, VirtualizerPinTarget, VirtualizerRange, VirtualizerRecycle, VirtualizerRenderItem, VirtualizerScrollBlock } from './cc-virtualizer.types.js'
 */

/**
 * Highest scroll height used. Above, the scroll space is scaled down (see `#ratio`).
 *
 * Far below what browsers can lay out: past about 280,000 pixels (2^24 of its 1/60 px units), Firefox rounds scroll
 * positions and transforms to a quarter of a pixel, each on its own. The items then move by a fraction of a pixel
 * whenever the scroll position changes under them, such as when the first items are removed.
 */
const MAX_SCROLL_HEIGHT = 250_000;
/** Distance to an edge, in pixels, under which the scroll position is at that edge. */
const EDGE_THRESHOLD = 2;
/** Distance to the `pin` edge, in pixels, under which a user scroll towards it pins again. */
const DEFAULT_PIN_THRESHOLD = 24;
/** Most render passes in a frame: each pass measures new items, then fills the viewport again. */
const MAX_PASSES = 4;
/** Most elements kept for reuse. */
const POOL_SIZE = 16;
/** Items trimmed before the items array is compacted. */
const COMPACT_THRESHOLD = 4096;

const DEFAULT_OVERSCAN = 200;

const STYLES = `
  :host {
    display: block;
    position: relative;
    overflow: auto;
    overflow-anchor: none;
    contain: strict;
  }
  /*
   * The scroll height is the spacer's: the items must not add to it (WebKit keeps the overflow of
   * the items at their position before their last transform). Horizontally, long lines scroll.
   */
  #spacer {
    position: relative;
    width: 100%;
    overflow-x: visible;
    overflow-y: clip;
  }
  /*
   * No \`will-change: transform\`: its own layer costs WebKit 15 to 34% more CPU, whether
   * following, scrolling or resizing, and saves nothing in Chromium and Firefox.
   */
  #items {
    position: absolute;
    inset: 0 0 auto 0;
  }
`;

/** @type {VirtualizerRenderItem<unknown>} */
const defaultRenderItem = (item, _index, recycled) => {
  const element = recycled ?? document.createElement('div');
  element.textContent = String(item);
  return element;
};

/**
 * A component that renders a long list of items, only the ones in view, and keeps the scroll position stable while
 * items are added, removed or resized.
 *
 * ## Details
 *
 * * Only the items in view and an overscan (200px above and below by default) are in the DOM: a few dozen elements
 *   for a million items.
 * * Item heights are measured by the component itself: there is no size estimation function to provide.
 * * Built for very frequent appends, such as a stream of logs: one render per frame, however many items arrive.
 * * The scroll position can be pinned to the end, the start or an item (`pin`, `pinTo()`). A user scroll releases it,
 *   a scroll back to the edge pins it again.
 * * Lists higher than 250,000 pixels get a scaled scroll range: past that, Firefox no longer places the items at
 *   whole pixels.
 * * About 4 bytes of bookkeeping per item.
 *
 * ## Usage
 *
 * The element is its own scroll container, with `contain: strict`: give it a height.
 *
 * Items are rendered by `renderItem` into elements that are children of the component, in its light DOM: style them
 * with regular CSS, from the document or from the shadow root the component is in. They are stacked in normal flow.
 * Their vertical margins are not measured: space them with padding or borders.
 *
 * Set `key` so that a row keeps its element and its measured height when the items are replaced by others with the
 * same keys.
 *
 * ## Technical details
 *
 * * This component does not use lit on purpose: it is a hot path, and `renderItem` may use lit's `render()` itself.
 * * Heights live in a `Float32Array`, `NaN` while unmeasured; unmeasured items count as the average measured height.
 *   Fenwick trees over blocks of 64 items hold the measured sums and counts, so an offset or a hit test costs
 *   O(log n).
 * * Mutations only update the model; a single render runs in the next animation frame. It renders the range in view,
 *   measures the new and updated elements and renders again until the heights are stable, so the painted frame is
 *   already right.
 * * Later size changes come from a `ResizeObserver` on each row, and from `load` events (images).
 *
 * @cssdisplay block
 *
 * @template T
 */
export class CcVirtualizer extends HTMLElement {
  /** @type {readonly string[]} */
  static observedAttributes = ['max-items', 'overscan', 'pin', 'pin-threshold', 'recycle'];

  /**
   * Resolves after the next render.
   *
   * @return {Promise<void>}
   */
  get updateComplete() {
    if (this.#frame === 0 && !this.#dirty) {
      return Promise.resolve();
    }
    if (this.#updateComplete === undefined) {
      /** @type {(value?: void) => void} */
      let resolve;
      /** @type {Promise<void>} */
      const promise = new Promise((done) => {
        resolve = done;
      });
      this.#updateComplete = { promise, resolve: () => resolve() };
    }
    return this.#updateComplete.promise;
  }

  /**
   * Item count.
   *
   * @return {number}
   */
  get length() {
    return this.#heights.length;
  }

  /**
   * The items. Do not mutate the returned array: use the methods of the list.
   *
   * @return {readonly T[]}
   */
  get items() {
    this.#compact(true);
    return this.#items;
  }

  /**
   * Replaces the items. When the new array extends the current items, and possibly drops some of
   * the first ones, the measured heights and the scroll position are kept.
   *
   * @param {readonly T[]} items
   */
  set items(items) {
    // The same array again (a framework setting its properties on every render): nothing changed.
    if (items === this.#items && this.#head === 0 && items.length === this.length) {
      return;
    }
    this.#setItems(items);
  }

  /**
   * Renders an item. Defaults to a `<div>` showing the item as a string.
   *
   * @return {VirtualizerRenderItem<T>}
   */
  get renderItem() {
    return this.#renderItem;
  }

  /** @param {VirtualizerRenderItem<T>} renderItem */
  set renderItem(renderItem) {
    if (renderItem === this.#renderItem) {
      return;
    }
    this.#renderItem = renderItem;
    this.refresh();
  }

  /**
   * Identifies the items, so that a row keeps its element, its measured height and its place in
   * the scroll position when the items are replaced by others with the same keys, or moved.
   * Defaults to the item itself.
   *
   * @return {VirtualizerItemKey<T> | undefined}
   */
  get key() {
    return this.#key;
  }

  /** @param {VirtualizerItemKey<T> | undefined} key */
  set key(key) {
    if (key === this.#key) {
      return;
    }
    this.#key = key;
    this.#stale = true;
    this.#scheduleRender();
  }

  /**
   * Height in pixels rendered above and below the viewport. Attribute: `overscan`.
   *
   * @return {number}
   */
  get overscan() {
    return this.#overscan;
  }

  /** @param {number} overscan */
  set overscan(overscan) {
    this.#overscan = Math.max(0, overscan);
    this.#scheduleRender();
  }

  /**
   * How rendered elements are reused (see `Recycle`). Attribute: `recycle`. Defaults to `item`.
   *
   * @return {VirtualizerRecycle}
   */
  get recycle() {
    return this.#recycleMode;
  }

  /** @param {VirtualizerRecycle} recycle */
  set recycle(recycle) {
    this.#recycleMode = recycle === 'position' ? 'position' : 'item';
  }

  /**
   * Most items kept: past it, the first items are removed. Attribute: `max-items`.
   * Defaults to `Infinity`.
   *
   * @return {number}
   */
  get maxItems() {
    return this.#maxItems;
  }

  /** @param {number} maxItems */
  set maxItems(maxItems) {
    this.#maxItems = Math.max(0, maxItems);
    this.#trim();
  }

  /**
   * The edge the scroll position sticks to, or `null`. Attribute: `pin`.
   *
   * Setting it pins the scroll position to that edge. A user scroll away from the edge releases
   * it, a user scroll back to the edge pins it again.
   *
   * @return {null | VirtualizerPinEdge}
   */
  get pin() {
    return this.#pinEdge;
  }

  /** @param {null | VirtualizerPinEdge} pin */
  set pin(pin) {
    const edge = pin === 'end' || pin === 'start' ? pin : null;
    // The same edge again: keep the pin as the user left it, released or not.
    if (edge === this.#pinEdge) {
      return;
    }
    this.#pinEdge = edge;
    if (this.#pinEdge == null) {
      this.releasePin();
    } else {
      this.pinTo(this.#pinEdge);
    }
  }

  /**
   * Distance to the `pin` edge, in pixels, under which a user scroll towards that edge pins the
   * list again: the user does not have to reach the very edge. Attribute: `pin-threshold`.
   * Defaults to 24.
   *
   * @return {number}
   */
  get pinThreshold() {
    return this.#pinThreshold;
  }

  /** @param {number} pinThreshold */
  set pinThreshold(pinThreshold) {
    this.#pinThreshold = Math.max(0, pinThreshold);
  }

  /**
   * Whether the scroll position is pinned.
   *
   * @return {boolean}
   */
  get pinned() {
    return this.#pinned != null && !this.#transient;
  }

  /**
   * The first and last visible items.
   *
   * @return {VirtualizerRange}
   */
  get visibleRange() {
    return { first: this.#visibleFirst, last: this.#visibleLast };
  }

  /** @type {T[]} */
  #items = [];
  /** Index in `#items` of the first item: items removed from the front are compacted later. */
  #head = 0;
  /** Whether `#items` is the array given by the user, to copy before mutating it. */
  #shared = false;
  #heights = new HeightIndex();
  /** @type {VirtualizerRenderItem<T>} */
  #renderItem = defaultRenderItem;
  #overscan = DEFAULT_OVERSCAN;
  #maxItems = Infinity;
  /** @type {null | VirtualizerPinEdge} */
  #pinEdge = null;
  #pinThreshold = DEFAULT_PIN_THRESHOLD;
  /** @type {null | VirtualizerPin} */
  #pinned = null;
  /** Whether `#pinned` only holds the target of `scrollToIndex` until it is measured. */
  #transient = false;
  /** Whether the next render sets the physical scroll position from the virtual one. */
  #jump = false;

  /** @type {VirtualizerItemKey<T> | undefined} */
  #key;
  /**
   * Rendered elements, for the items `[#first, #first + #rendered.length)`, unless stale.
   *
   * @type {HTMLElement[]}
   */
  #rendered = [];
  /**
   * The item each rendered element shows.
   *
   * @type {T[]}
   */
  #renderedItems = [];
  #first = 0;
  /** A render of the first items is queued in a microtask (`#renderFirstItemsNow`). */
  #firstRenderQueued = false;
  /**
   * Whether the items changed around the rendered ones, so that `#first` no longer locates them:
   * the next render matches the elements to the items by key.
   */
  #stale = false;
  /** Items to render again, or all of them. */
  #refreshAll = false;
  #refreshItems = new Set();
  /** Whether the next render measures every rendered element. */
  #measureAll = false;
  /** @type {HTMLElement[]} */
  #pool = [];
  /** @type {VirtualizerRecycle} */
  #recycleMode = 'item';

  /**
   * Virtual scroll position: the offset of the viewport top in the list. It differs from the
   * physical `scrollTop` when the list is higher than `MAX_SCROLL_HEIGHT`.
   */
  #top = 0;
  /** Whether the list was seen without a height: its scroll position is the browser's. */
  #hidden = false;
  /** `scrollTop` when last set or seen, to tell user scrolls from ours. */
  #scrollTop = 0;
  /** The item at the viewport top, and the distance from its top: kept stable across changes. */
  #anchor = { index: 0, offset: 0 };
  #viewportHeight = 0;
  #viewportWidth = 0;
  #visibleFirst = 0;
  #visibleLast = -1;
  /** @type {number | undefined} */
  #touchY;
  /** Whether the user drags the scrollbar. */
  #dragging = false;

  #frame = 0;
  #dirty = false;
  /** @type {{ promise: Promise<void>, resolve: () => void } | undefined} */
  #updateComplete;

  /** @type {HTMLElement} */
  #spacer;
  /** @type {HTMLElement} */
  #container;
  /** @type {ResizeObserver} */
  #itemObserver;
  /** @type {ResizeObserver} */
  #hostObserver;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLES;
    this.#spacer = document.createElement('div');
    this.#spacer.id = 'spacer';
    this.#spacer.part.add('spacer');
    this.#container = document.createElement('div');
    this.#container.id = 'items';
    this.#container.part.add('items');
    this.#container.append(document.createElement('slot'));
    this.#spacer.append(this.#container);
    root.append(style, this.#spacer);
    this.#itemObserver = new ResizeObserver((entries) => {
      this.#handleItemsResize(entries);
    });
    this.#hostObserver = new ResizeObserver((entries) => {
      this.#handleHostResize(entries);
    });
  }

  connectedCallback() {
    // A scroll container must be reachable from the keyboard.
    if (!this.hasAttribute('tabindex')) {
      this.tabIndex = 0;
    }
    this.addEventListener('scroll', this.#onScroll, { passive: true });
    this.addEventListener('wheel', this.#onWheel, { passive: true });
    this.addEventListener('touchstart', this.#onTouchStart, { passive: true });
    this.addEventListener('touchmove', this.#onTouchMove, { passive: true });
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('pointerdown', this.#onPointerDown);
    // `load` does not bubble: captured, for the images of the items.
    this.addEventListener('load', this.#onContentLoad, { capture: true });
    this.#hostObserver.observe(this);
    for (const element of this.#rendered) {
      this.#itemObserver.observe(element);
    }
    // Render now: the first frame shows the items, rather than the next one.
    if (this.#frame !== 0) {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
    }
    this.#render();
  }

  disconnectedCallback() {
    this.removeEventListener('scroll', this.#onScroll);
    this.removeEventListener('wheel', this.#onWheel);
    this.removeEventListener('touchstart', this.#onTouchStart);
    this.removeEventListener('touchmove', this.#onTouchMove);
    this.removeEventListener('keydown', this.#onKeyDown);
    this.removeEventListener('pointerdown', this.#onPointerDown);
    this.removeEventListener('load', this.#onContentLoad, { capture: true });
    this.#hostObserver.disconnect();
    this.#itemObserver.disconnect();
    if (this.#frame !== 0) {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#dirty = true;
    }
  }

  /**
   * @param {string} name
   * @param {null | string} _old
   * @param {null | string} value
   */
  attributeChangedCallback(name, _old, value) {
    switch (name) {
      case 'max-items': {
        const parsed = value == null ? Number.NaN : Number.parseInt(value, 10);
        this.maxItems = Number.isNaN(parsed) ? Infinity : parsed;
        break;
      }
      case 'overscan': {
        const parsed = value == null ? Number.NaN : Number.parseFloat(value);
        this.overscan = Number.isNaN(parsed) ? DEFAULT_OVERSCAN : parsed;
        break;
      }
      case 'pin': {
        this.pin = value === 'end' || value === 'start' ? value : null;
        break;
      }
      case 'pin-threshold': {
        const parsed = value == null ? Number.NaN : Number.parseFloat(value);
        this.pinThreshold = Number.isNaN(parsed) ? DEFAULT_PIN_THRESHOLD : parsed;
        break;
      }
      case 'recycle': {
        this.recycle = value === 'position' ? 'position' : 'item';
        break;
      }
      default:
        break;
    }
  }

  /**
   * Item at an index, negative indexes counting from the end.
   *
   * @param {number} index
   * @return {T | undefined}
   */
  at(index) {
    const length = this.length;
    const resolved = index < 0 ? index + length : index;
    return resolved < 0 || resolved >= length ? undefined : this.#items[this.#head + resolved];
  }

  /**
   * Item at an index, in range.
   *
   * @param {number} index
   * @return {T}
   */
  #item(index) {
    return itemAt(this.#items, this.#head + index);
  }

  /**
   * Appends items. Returns the new item count.
   *
   * @param {T[]} items
   * @return {number}
   */
  push(...items) {
    return this.pushAll(items);
  }

  /**
   * Appends items, from any iterable: unlike `push`, not limited by the argument count.
   *
   * @param {Iterable<T>} items
   * @return {number}
   */
  pushAll(items) {
    this.#own();
    const target = this.#items;
    const before = target.length;
    for (const item of items) {
      target.push(item);
    }
    const added = target.length - before;
    if (added > 0) {
      this.#heights.push(added);
      this.#trim();
      this.#scheduleRender();
    }
    return this.length;
  }

  /**
   * Inserts items at the front. Returns the new item count.
   *
   * @param {T[]} items
   * @return {number}
   */
  unshift(...items) {
    this.splice(0, 0, ...items);
    return this.length;
  }

  /** Removes the first `count` items. */
  removeFirst(count = 1) {
    const removed = Math.min(Math.max(count, 0), this.length);
    if (removed === 0) {
      return;
    }
    if (!this.#shared) {
      // Let the garbage collector take them before the next compaction.
      this.#items.fill(undefined, this.#head, this.#head + removed);
    }
    this.#head += removed;
    this.#heights.shift(removed);
    this.#compact(false);
    this.#shiftIndexes(0, removed, 0);
    this.#pinWhenEmpty();
    this.#scheduleRender();
  }

  /**
   * Removes `deleteCount` items at `start`, and inserts `items` there. Returns the removed items.
   *
   * @param {number} start
   * @param {number} deleteCount
   * @param {T[]} items
   * @return {T[]}
   */
  splice(start, deleteCount, ...items) {
    const length = this.length;
    const from = start < 0 ? Math.max(length + start, 0) : Math.min(start, length);
    const deleted = Math.min(Math.max(deleteCount, 0), length - from);
    if (deleted === 0 && items.length === 0) {
      return [];
    }
    if (from === length && deleted === 0) {
      this.pushAll(items);
      return [];
    }
    this.#own();
    this.#compact(true);
    const removed = this.#items.splice(from, deleted, ...items);
    this.#heights.splice(from, deleted, items.length);
    this.#shiftIndexes(from, deleted, items.length);
    this.#trim();
    this.#pinWhenEmpty();
    this.#scheduleRender();
    return removed;
  }

  /** Removes all items. */
  clear() {
    this.#setItems([]);
  }

  /**
   * Renders the visible items again: call it when their content changed in place. With an index,
   * renders only that item. Items replaced by other objects are rendered again without it.
   *
   * @param {number} [index]
   */
  refresh(index) {
    if (index === undefined) {
      this.#refreshAll = true;
    } else if (index >= 0 && index < this.length) {
      this.#refreshItems.add(this.#item(index));
    }
    this.#scheduleRender();
  }

  /**
   * Scrolls to an item. With `pin`, keeps the item there until the user scrolls.
   *
   * @param {number} index
   * @param {{ block?: VirtualizerScrollBlock; pin?: boolean }} [options={}]
   */
  scrollToIndex(index, options = {}) {
    const block = options.block ?? 'start';
    if (options.pin === true) {
      this.pinTo({ block, index });
      return;
    }
    // Pinned until the next render has measured the item, then released silently.
    this.#release(true);
    this.#pinned = { block, index: this.#clampIndex(index) };
    this.#transient = true;
    this.#jump = true;
    this.#scheduleRender();
  }

  /**
   * Pins the scroll position to an edge or an item. Defaults to the `pin` edge, or the end.
   *
   * @param {VirtualizerPinTarget} [target=this.#pinEdge ?? 'end']
   */
  pinTo(target = this.#pinEdge ?? 'end') {
    /** @type {VirtualizerPin} */
    const pin =
      typeof target === 'string' ? target : { block: target.block ?? 'start', index: this.#clampIndex(target.index) };
    const wasPinned = this.pinned;
    this.#pinned = pin;
    this.#transient = false;
    this.#jump = true;
    if (!wasPinned) {
      this.#dispatchPinChange();
    }
    this.#scheduleRender();
  }

  /** Releases the pinned scroll position: it then stays where it is. */
  releasePin() {
    this.#release(true);
  }

  /** @param {boolean} dispatch */
  #release(dispatch) {
    if (this.#pinned == null) {
      return;
    }
    const wasPinned = this.pinned;
    this.#pinned = null;
    this.#transient = false;
    this.#captureAnchor();
    if (dispatch && wasPinned) {
      this.#dispatchPinChange();
    }
  }

  #dispatchPinChange() {
    this.dispatchEvent(new CcVirtualizerPinChangeEvent(this.pinned));
  }

  // Data

  /**
   * @param {T} item
   * @param {number} index
   * @return {unknown}
   */
  #keyOf(item, index) {
    return this.#key === undefined ? item : this.#key(item, index);
  }

  /**
   * Replaces the items with a diff by key, so that the rows still there keep their measured
   * heights and the scroll position: first items dropped (a sliding window), then common first and
   * last items, then the changed middle, whose items are matched by key.
   *
   * @param {readonly T[]} items
   */
  #setItems(items) {
    const previous = this.#items;
    const head = this.#head;
    const oldLength = this.length;
    const newLength = items.length;
    /**
     * @param {number} index
     * @return {unknown}
     */
    const oldKey = (index) => this.#keyOf(itemAt(previous, head + index), index);
    /**
     * @param {number} index
     * @return {unknown}
     */
    const newKey = (index) => this.#keyOf(itemAt(items, index), index);
    const anchor = this.#anchor;
    const anchorKey = oldLength > 0 ? oldKey(this.#clampIndex(anchor.index)) : undefined;
    const pinned = this.#pinned;
    const pinnedKey =
      pinned != null && typeof pinned !== 'string' && oldLength > 0
        ? oldKey(this.#clampIndex(pinned.index))
        : undefined;

    // Common first and last items, after the first items dropped, if any.
    /**
     * @param {number} dropped
     * @return {[prefix: number, suffix: number]}
     */
    const common = (dropped) => {
      const rest = oldLength - dropped;
      let prefix = 0;
      while (prefix < rest && prefix < newLength && oldKey(dropped + prefix) === newKey(prefix)) {
        prefix++;
      }
      let suffix = 0;
      while (
        suffix < rest - prefix &&
        suffix < newLength - prefix &&
        oldKey(oldLength - 1 - suffix) === newKey(newLength - 1 - suffix)
      ) {
        suffix++;
      }
      return [prefix, suffix];
    };
    // Dropped first items: the new first item is further in the current ones.
    let dropped = 0;
    if (oldLength > 0 && newLength > 0 && oldKey(0) !== newKey(0)) {
      const first = newKey(0);
      for (let i = 1; i < oldLength; i++) {
        if (oldKey(i) === first) {
          dropped = i;
          break;
        }
      }
    }
    let [prefix, suffix] = common(dropped);
    if (dropped > 0) {
      // Dropped only if none of those items comes back among the new ones (a reorder).
      const droppedKeys = new Set();
      for (let i = 0; i < dropped; i++) {
        droppedKeys.add(oldKey(i));
      }
      let back = prefix === 0;
      for (let i = prefix; !back && i < newLength - suffix; i++) {
        back = droppedKeys.has(newKey(i));
      }
      if (back) {
        dropped = 0;
        [prefix, suffix] = common(0);
      }
    }

    // Measured heights of the changed middle, by key, to restore those of the moved items.
    const middleStart = dropped + prefix;
    const middleEnd = oldLength - suffix;
    const measured = new Map();
    const replaced = middleEnd > middleStart && newLength - prefix - suffix > 0;
    for (let i = replaced ? middleStart : middleEnd; i < middleEnd; i++) {
      const height = this.#heights.measured(i);
      if (height !== undefined) {
        measured.set(oldKey(i), height);
      }
    }

    this.#adopt(items);
    if (dropped > 0) {
      this.#heights.shift(dropped);
      this.#shiftIndexes(0, dropped, 0, true);
    }
    const deleted = middleEnd - middleStart;
    const inserted = newLength - prefix - suffix;
    if (deleted > 0 || inserted > 0) {
      this.#heights.splice(prefix, deleted, inserted);
      // No key to compute when no measured height can come back (a first `items`, for instance).
      for (let i = prefix; measured.size > 0 && i < prefix + inserted; i++) {
        const height = measured.get(newKey(i));
        if (height !== undefined) {
          this.#heights.set(i, height);
        }
      }
      this.#shiftIndexes(prefix, deleted, inserted, false);
      // The anchor and the pinned item, if in the middle, follow their keys.
      /**
       * @param {unknown} key
       * @return {number}
       */
      const find = (key) => {
        for (let i = prefix; i < prefix + inserted; i++) {
          if (newKey(i) === key) {
            return i;
          }
        }
        return -1;
      };
      const anchorIndex = anchor.index - dropped;
      if (anchorKey !== undefined && anchorIndex >= prefix && anchorIndex < prefix + deleted) {
        const index = find(anchorKey);
        if (index >= 0) {
          this.#anchor = { index, offset: anchor.offset };
        }
      }
      const current = this.#pinned;
      if (current != null && typeof current !== 'string' && pinned != null) {
        const pinnedIndex = typeof pinned === 'string' ? -1 : pinned.index - dropped;
        if (pinnedIndex >= prefix && pinnedIndex < prefix + deleted) {
          const index = find(pinnedKey);
          if (index >= 0) {
            this.#pinned = { ...current, index };
          } else {
            this.#release(true);
          }
        }
      }
    }
    this.#trim();
    this.#pinWhenEmpty();
    this.#scheduleRender();
    this.#renderFirstItemsNow();
  }

  /**
   * Renders the first items of a connected list that shows none yet in a microtask, rather than in
   * the next frame: the frame being prepared already shows them, as when the list is connected
   * with its items. The rest of the current task (setting `pin`, `releasePin()`...) still applies
   * before that render. Later changes render once per frame.
   */
  #renderFirstItemsNow() {
    if (this.#firstRenderQueued || !this.isConnected || this.#rendered.length > 0 || this.length === 0) {
      return;
    }
    this.#firstRenderQueued = true;
    queueMicrotask(() => {
      this.#firstRenderQueued = false;
      if (this.#frame === 0 || !this.isConnected || this.#rendered.length > 0) {
        return;
      }
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#render();
    });
  }

  /**
   * An emptied list starts over at its `pin` edge: with nothing to scroll, the user could not pin
   * it again, and the next items would not be followed.
   */
  #pinWhenEmpty() {
    if (this.length === 0 && this.#pinEdge != null && this.#pinned == null) {
      this.pinTo(this.#pinEdge);
    }
  }

  /** @param {readonly T[]} items */
  #adopt(items) {
    // Not mutated while shared: `#own` copies it first.
    this.#items = /** @type {T[]} */ (items);
    this.#head = 0;
    this.#shared = true;
  }

  /** Copies the items given by the user before the first mutation. */
  #own() {
    if (this.#shared) {
      this.#items = this.#items.slice(this.#head, this.#head + this.length);
      this.#head = 0;
      this.#shared = false;
    }
  }

  /**
   * Drops the removed first items from the array, now or when they are many.
   *
   * @param {boolean} now
   */
  #compact(now) {
    if (this.#head > 0 && (now || this.#head >= Math.max(COMPACT_THRESHOLD, this.length))) {
      this.#items = this.#items.slice(this.#head, this.#head + this.length);
      this.#head = 0;
      this.#shared = false;
    }
  }

  #trim() {
    const excess = this.length - this.#maxItems;
    if (excess > 0) {
      this.removeFirst(excess);
    }
  }

  /**
   * Updates the rendered elements, the anchor and the pinned item after `deleted` items were
   * removed at `start` and `inserted` items were inserted there. A pinned item among the deleted
   * ones releases the pin, unless `releasePin` is false (the caller relocates it).
   *
   * @param {number} start
   * @param {number} deleted
   * @param {number} inserted
   */
  #shiftIndexes(start, deleted, inserted, releasePin = true) {
    const shift = inserted - deleted;
    const end = start + deleted;
    // Rendered elements: shifted when the change is before them, untouched when after them,
    // otherwise matched to the items by key on the next render.
    const count = this.#rendered.length;
    if (!this.#stale && count > 0) {
      if (end <= this.#first) {
        this.#first += shift;
      } else if (start < this.#first + count) {
        this.#stale = true;
      }
    }
    /**
     * @param {number} index
     * @return {number}
     */
    const remap = (index) => (index >= end ? index + shift : index >= start ? start : index);
    if (this.length - shift === 0) {
      // Was empty: the anchor was on no item.
      this.#anchor = { index: 0, offset: 0 };
      return;
    }
    // The visible range keeps naming the same items until the next render measures it again: read in between (to
    // scroll an item into view), the old indexes would name other items. No event: the items in view did not change.
    if (this.length === 0) {
      this.#visibleFirst = 0;
      this.#visibleLast = -1;
    } else if (this.#visibleLast >= this.#visibleFirst) {
      this.#visibleFirst = this.#clampIndex(remap(this.#visibleFirst));
      this.#visibleLast = this.#clampIndex(remap(this.#visibleLast));
    }
    this.#anchor = {
      index: this.#clampIndex(remap(this.#anchor.index)),
      offset: this.#anchor.index >= start && this.#anchor.index < end ? 0 : this.#anchor.offset,
    };
    const pinned = this.#pinned;
    if (pinned != null && typeof pinned !== 'string') {
      if (pinned.index >= start && pinned.index < end) {
        if (releasePin) {
          this.#release(true);
        }
      } else {
        this.#pinned = { ...pinned, index: remap(pinned.index) };
      }
    }
  }

  /**
   * @param {number} index
   * @return {number}
   */
  #clampIndex(index) {
    return Math.min(Math.max(Math.trunc(index), 0), Math.max(this.length - 1, 0));
  }

  // Scroll

  /**
   * Ratio of the virtual scroll range to the physical one: 1 unless the list is very high.
   *
   * @param {number} total
   * @param {number} viewport
   * @return {number}
   */
  #ratio(total, viewport) {
    if (total <= MAX_SCROLL_HEIGHT) {
      return 1;
    }
    return (total - viewport) / (MAX_SCROLL_HEIGHT - viewport);
  }

  #captureAnchor() {
    const index = this.#heights.indexAt(this.#top);
    this.#anchor = index < 0 ? { index: 0, offset: 0 } : { index, offset: this.#top - this.#heights.offsetOf(index) };
  }

  /**
   * The virtual scroll position wanted by the pin or the anchor.
   *
   * @param {number} total
   * @param {number} viewport
   * @return {number}
   */
  #targetTop(total, viewport) {
    const pinned = this.#pinned;
    const heights = this.#heights;
    /** @type {number} */
    let top;
    if (pinned === 'end') {
      top = total - viewport;
    } else if (pinned === 'start') {
      top = 0;
    } else if (pinned != null) {
      const itemTop = heights.offsetOf(pinned.index);
      const height = heights.get(pinned.index);
      top =
        pinned.block === 'start'
          ? itemTop
          : pinned.block === 'end'
            ? itemTop + height - viewport
            : itemTop + (height - viewport) / 2;
    } else {
      top = heights.offsetOf(this.#anchor.index) + this.#anchor.offset;
    }
    return Math.min(Math.max(top, 0), Math.max(total - viewport, 0));
  }

  #onScroll = () => {
    this.#syncScroll();
  };

  /**
   * Takes in a scroll position set by someone else, if any. Called by the scroll event, and before
   * the list corrects the scroll position: a scroll can happen before a resize observation in the
   * same frame, while its event comes later.
   */
  #syncScroll() {
    // Hidden (`display: none`, or no height), then shown again: the browser drops the scroll
    // position, or restores an old one, and neither is a user scroll. The pin or the anchor is
    // applied again once the list has a height.
    if (this.clientHeight === 0 || this.#hidden) {
      this.#hidden = this.clientHeight === 0;
      this.#scrollTop = this.scrollTop;
      this.#jump = true;
      return;
    }
    const scrollTop = this.scrollTop;
    const delta = scrollTop - this.#scrollTop;
    if (Math.abs(delta) < 0.5) {
      // Our own scroll.
      return;
    }
    this.#scrollTop = scrollTop;
    const total = this.#heights.total;
    // The viewport height now: the scroll may come from a resize, the browser clamping the scroll
    // position to a viewport grown since the last render.
    const viewport = (this.#viewportHeight = this.clientHeight);
    const ratio = this.#ratio(total, viewport);
    const physicalMax = Math.max(Math.min(total, MAX_SCROLL_HEIGHT) - viewport, 0);
    if (ratio === 1) {
      this.#top = scrollTop;
    } else if (!this.#dragging && Math.abs(delta) < viewport) {
      // Moves 1:1 in the virtual space, so that wheel and keys scroll by the usual distance.
      this.#top += delta;
    } else {
      // The scrollbar: proportional.
      this.#top = scrollTop * ratio;
    }
    if (scrollTop <= 0) {
      this.#top = Math.min(this.#top, 0);
    } else if (scrollTop >= physicalMax - 0.5) {
      this.#top = Math.max(this.#top, total - viewport);
    }
    this.#top = Math.min(Math.max(this.#top, 0), Math.max(total - viewport, 0));

    const pinned = this.#pinned;
    const toEnd = total - viewport - this.#top;
    // At the bottom of what the browser can scroll: not a scroll away from the end, whatever the
    // heights not measured yet say.
    const atEnd = toEnd <= EDGE_THRESHOLD || scrollTop >= this.scrollHeight - viewport - 1;
    if (pinned === 'end' ? !atEnd : pinned === 'start' ? this.#top > EDGE_THRESHOLD : pinned != null) {
      this.#release(true);
    } else if (pinned == null && this.#pinEdge != null) {
      // Pinned again at the edge, or near it when scrolling towards it: scrolling away inside the
      // threshold must not pin again what the user just released.
      const toEdge = this.#pinEdge === 'end' ? (atEnd ? 0 : toEnd) : this.#top;
      const towards = this.#pinEdge === 'end' ? delta > 0 : delta < 0;
      if (toEdge <= EDGE_THRESHOLD || (towards && toEdge <= this.#pinThreshold)) {
        this.pinTo(this.#pinEdge);
      }
    }
    if (this.#pinned == null) {
      this.#captureAnchor();
    }
    this.#scheduleRender();
  }

  /**
   * Scrolling towards the start releases a pin to the end, and conversely, unless the scroll
   * position is already at that edge: then nothing scrolls, and nothing would pin it again.
   *
   * @param {number} direction
   */
  #releaseTowards(direction) {
    const pinned = this.#pinned;
    if (pinned == null || direction === 0) {
      return;
    }
    const canScroll =
      direction < 0
        ? this.#top > EDGE_THRESHOLD
        : this.#top < this.#heights.total - this.#viewportHeight - EDGE_THRESHOLD;
    if (canScroll && (typeof pinned !== 'string' || (pinned === 'end') === direction < 0)) {
      this.#release(true);
    }
  }

  /** @param {WheelEvent} event */
  #onWheel = (event) => {
    this.#releaseTowards(event.deltaY);
  };

  /** @param {TouchEvent} event */
  #onTouchStart = (event) => {
    this.#touchY = event.touches[0]?.clientY;
  };

  /** @param {TouchEvent} event */
  #onTouchMove = (event) => {
    const y = event.touches[0]?.clientY;
    if (y !== undefined && this.#touchY !== undefined) {
      // The content follows the finger: moving it down scrolls towards the start.
      this.#releaseTowards(this.#touchY - y);
    }
    this.#touchY = y;
  };

  /** @param {KeyboardEvent} event */
  #onKeyDown = (event) => {
    // A key whose default action is prevented scrolls nothing: the page may use it to scroll an item into view.
    if (event.defaultPrevented) {
      return;
    }
    const direction = KEY_DIRECTIONS[event.key];
    if (direction !== undefined) {
      this.#releaseTowards(event.key === ' ' && event.shiftKey ? -direction : direction);
    }
  };

  /** @param {PointerEvent} event */
  #onPointerDown = (event) => {
    // On the scrollbar: the user takes over.
    if (event.target === this && event.offsetX >= this.clientWidth) {
      this.#dragging = true;
      this.#release(true);
      addEventListener('pointerup', this.#onPointerUp, { once: true });
      addEventListener('pointercancel', this.#onPointerUp, { once: true });
    }
  };

  /**
   * An image (or other content) of an item loaded: measure the items in the next frame, before
   * paint. Resize observations alone can come a frame late (Firefox), showing a frame where the
   * items are not where they should be.
   */
  #onContentLoad = () => {
    this.#measureAll = true;
    this.#scheduleRender();
  };

  #onPointerUp = () => {
    this.#dragging = false;
    removeEventListener('pointerup', this.#onPointerUp);
    removeEventListener('pointercancel', this.#onPointerUp);
  };

  // Rendering

  #scheduleRender() {
    this.#dirty = true;
    if (this.#frame === 0 && this.isConnected) {
      this.#frame = requestAnimationFrame(() => {
        this.#frame = 0;
        this.#render();
      });
    }
  }

  #render() {
    this.#dirty = false;
    const heights = this.#heights;
    const viewport = (this.#viewportHeight = this.clientHeight);
    this.#viewportWidth = this.clientWidth;
    this.#syncScroll();

    let changed = false;
    for (let pass = 0; pass < MAX_PASSES; pass++) {
      const total = heights.total;
      const top = this.#targetTop(total, viewport);
      this.#top = top;
      this.#applyScroll(total, viewport);

      // Range to render.
      let first = 0;
      let last = -1;
      if (this.length > 0 && viewport > 0) {
        first = heights.indexAt(top - this.#overscan);
        last = heights.indexAt(top + viewport + this.#overscan);
      }
      const touched = this.#reconcile(first, last);
      if (this.#measureAll) {
        this.#measureAll = false;
        touched.length = 0;
        for (const [position, element] of this.#rendered.entries()) {
          touched.push([this.#first + position, element]);
        }
      }

      // Measure the new and updated elements: their heights replace the estimate or the previous
      // measure, so render again.
      changed = false;
      for (const [index, element] of touched) {
        if (heights.set(index, element.getBoundingClientRect().height) !== 0) {
          changed = true;
        }
      }
      if (!changed) {
        break;
      }
    }
    if (changed) {
      // Not stable yet: keep the target in place now, finish in the next frame.
      this.#top = this.#targetTop(heights.total, viewport);
      this.#applyScroll(heights.total, viewport);
      this.#scheduleRender();
    }
    this.#position();
    if (this.#transient && !changed) {
      this.#release(false);
    }
    if (!changed && this.#pinned == null && viewport > 0) {
      // The anchor was kept on its item while heights changed: that item may no longer be the one
      // at the top, when it shrank. The next changes keep the item at the top in place. Hidden,
      // the list has no view to take it from.
      this.#captureAnchor();
    }
    this.#updateVisibleRange();

    if (!changed) {
      const done = this.#updateComplete;
      this.#updateComplete = undefined;
      done?.resolve();
    }
  }

  /**
   * Sets the spacer height and the physical scroll position from `#top`.
   *
   * @param {number} total
   * @param {number} viewport
   */
  #applyScroll(total, viewport) {
    const physicalTotal = Math.min(total, MAX_SCROLL_HEIGHT);
    const height = `${physicalTotal}px`;
    if (this.#spacer.style.height !== height) {
      this.#spacer.style.height = height;
    }
    const ratio = this.#ratio(total, viewport);
    const physicalMax = Math.max(physicalTotal - viewport, 0);
    /** @type {number} */
    let scrollTop;
    if (ratio === 1) {
      scrollTop = this.#top;
    } else if (this.#pinned === 'end' || this.#top >= total - viewport - EDGE_THRESHOLD) {
      scrollTop = physicalMax;
    } else if (this.#pinned === 'start' || this.#top <= EDGE_THRESHOLD) {
      scrollTop = 0;
    } else {
      // Keep the physical position unless it drifted too far from the proportional one, and
      // never under the user's pointer.
      const proportional = this.#top / ratio;
      const current = this.scrollTop;
      scrollTop =
        this.#jump || (!this.#dragging && Math.abs(current - proportional) > viewport) ? proportional : current;
    }
    this.#jump = false;
    scrollTop = Math.min(Math.max(scrollTop, 0), physicalMax);
    if (Math.abs(this.scrollTop - scrollTop) >= 0.5) {
      // On a whole device pixel: Firefox paints the scroll position on one, and text on one too, but not an SVG. At a
      // fraction that changes from a render to the next, an icon would move by a pixel against the text. The items
      // transform takes the fraction instead (see `#position()`).
      const pixelRatio = devicePixelRatio;
      this.scrollTop = Math.round(scrollTop * pixelRatio) / pixelRatio;
    }
    // Read back: browsers round and clamp it.
    this.#scrollTop = this.scrollTop;
  }

  /** Places the rendered items: the first one at its offset, relative to the viewport top. */
  #position() {
    const offset = this.#heights.offsetOf(this.#first) - this.#top + this.#scrollTop;
    const transform = `translateY(${offset}px)`;
    if (this.#container.style.transform !== transform) {
      this.#container.style.transform = transform;
    }
  }

  #updateVisibleRange() {
    let first = 0;
    let last = -1;
    if (this.length > 0 && this.#viewportHeight > 0) {
      first = this.#heights.indexAt(this.#top);
      last = this.#heights.indexAt(this.#top + this.#viewportHeight - 0.5);
    }
    if (first !== this.#visibleFirst || last !== this.#visibleLast) {
      this.#visibleFirst = first;
      this.#visibleLast = last;
      this.dispatchEvent(new CcVirtualizerRangeChangeEvent({ first, last }));
    }
  }

  /**
   * Renders the items `[first, last]`. A rendered element showing the same item is kept as is; one
   * showing an item with the same key is updated through `renderItem`; the others are recycled.
   * The DOM then only gets the moves and insertions needed to put the elements in order.
   *
   * @param {number} first
   * @param {number} last
   * @return {Array<[number, HTMLElement]>} The elements given to `renderItem`, by item index: their height may have changed.
   */
  #reconcile(first, last) {
    const old = this.#rendered;
    const oldItems = this.#renderedItems;
    const oldFirst = this.#first;
    /** @type {HTMLElement[]} */
    const rendered = [];
    /** @type {T[]} */
    const renderedItems = [];
    /** @type {Array<[number, HTMLElement]>} */
    const touched = [];
    const used = new Uint8Array(old.length);

    // Where to find the element of an item: by index, or by key once the items changed.
    /** @type {Map<unknown, number[]> | undefined} */
    let byKey;
    if (this.#stale) {
      byKey = new Map();
      for (let position = old.length - 1; position >= 0; position--) {
        const key = this.#keyOf(itemAt(oldItems, position), oldFirst + position);
        const positions = byKey.get(key);
        if (positions === undefined) {
          byKey.set(key, [position]);
        } else {
          positions.push(position);
        }
      }
    }

    // Positional reuse: the elements free to show another item, in their order, and the rows that
    // stay with their item (focus, text selection).
    /** @type {number[] | undefined} */
    let free;
    /** @type {Set<number> | undefined} */
    let held;
    if (byKey === undefined && this.#recycleMode === 'position') {
      held = this.#heldPositions(old);
      free = [];
      for (let position = 0; position < old.length; position++) {
        const index = oldFirst + position;
        if (!held.has(position) || index < first || index > last) {
          free.push(position);
        }
      }
      free.reverse();
    }

    for (let index = first; index <= last; index++) {
      const item = this.#item(index);
      let position = -1;
      if (free !== undefined && held !== undefined) {
        const own = index - oldFirst;
        position = own >= 0 && own < old.length && held.has(own) ? own : (free.pop() ?? -1);
      } else if (byKey === undefined) {
        const candidate = index - oldFirst;
        position = candidate >= 0 && candidate < old.length ? candidate : -1;
      } else {
        position = byKey.get(this.#keyOf(item, index))?.pop() ?? -1;
      }
      /** @type {HTMLElement} */
      let element;
      const current = position >= 0 ? old[position] : undefined;
      if (current === undefined) {
        element = this.#renderItem(item, index, this.#pool.pop());
        if (this.isConnected) {
          this.#itemObserver.observe(element);
        }
        touched.push([index, element]);
      } else {
        used[position] = 1;
        element = current;
        if (oldItems[position] !== item || this.#refreshAll || this.#refreshItems.has(item)) {
          element = this.#renderItem(item, index, current);
          if (element !== current) {
            this.#recycle(current);
            if (this.isConnected) {
              this.#itemObserver.observe(element);
            }
          }
          touched.push([index, element]);
        }
      }
      rendered.push(element);
      renderedItems.push(item);
    }
    for (let position = 0; position < old.length; position++) {
      const element = old[position];
      if (used[position] === 0 && element !== undefined) {
        this.#recycle(element);
      }
    }

    const anchors =
      held === undefined || held.size === 0 ? undefined : new Set([...held].map((position) => old[position]));
    // Put the elements in order: walk the children, inserting the missing elements in batches.
    let next = this.firstElementChild;
    /** @type {DocumentFragment | undefined} */
    let batch;
    for (const element of rendered) {
      if (element === next) {
        if (batch !== undefined) {
          this.insertBefore(batch, next);
          batch = undefined;
        }
        next = next.nextElementSibling;
      } else if (anchors?.has(element) === true && element.parentNode === this) {
        // A row holding the focus or the selection is never moved, which would lose them: the
        // elements before it in the DOM that come after it are moved instead, when their turn comes.
        if (batch !== undefined) {
          this.insertBefore(batch, next);
          batch = undefined;
        }
        next = element.nextElementSibling;
      } else {
        batch ??= document.createDocumentFragment();
        batch.append(element);
      }
    }
    if (batch !== undefined) {
      this.insertBefore(batch, next);
    }

    this.#rendered = rendered;
    this.#renderedItems = renderedItems;
    this.#first = rendered.length > 0 ? first : 0;
    this.#stale = false;
    this.#refreshAll = false;
    this.#refreshItems.clear();
    return touched;
  }

  /**
   * Positions, among the rendered elements, of the rows that must stay with their item when
   * elements are reused by position: the one holding the focus, and those the text selection
   * spans. Cheap when there is no selection: one call to `getSelection()`.
   *
   * @param {readonly HTMLElement[]} rendered
   * @return {Set<number>}
   */
  #heldPositions(rendered) {
    const held = new Set();
    if (rendered.length === 0) {
      return held;
    }
    const root = this.getRootNode();
    const focused = root instanceof Document || root instanceof ShadowRoot ? root.activeElement : null;
    if (focused != null && focused !== this && this.contains(focused)) {
      const position = rendered.findIndex((element) => element.contains(focused));
      if (position >= 0) {
        held.add(position);
      }
    }
    const selection = document.getSelection();
    if (selection == null || selection.rangeCount === 0) {
      return held;
    }
    // The selection in the tree of the list: `getComposedRanges` reaches into the shadow root the
    // list is in, where the selection itself stops at its host (and reads collapsed in WebKit).
    const range =
      root instanceof ShadowRoot && 'getComposedRanges' in selection
        ? selection.getComposedRanges({ shadowRoots: [root] })[0]
        : selection.getRangeAt(0);
    if (range === undefined || range.collapsed) {
      return held;
    }
    const start = range.startContainer;
    const end = range.endContainer;
    /**
     * @param {Node} node
     * @return {number}
     */
    const positionOf = (node) => {
      if (this.contains(node) && node !== this) {
        const position = rendered.findIndex((element) => element.contains(node));
        if (position >= 0) {
          return position;
        }
      }
      // Outside the rows: before or after them all.
      const relation = rendered[0]?.compareDocumentPosition(node) ?? 0;
      return relation & Node.DOCUMENT_POSITION_PRECEDING ? -1 : rendered.length;
    };
    const a = positionOf(start);
    const b = positionOf(end);
    const from = Math.max(0, Math.min(a, b));
    const to = Math.min(rendered.length - 1, Math.max(a, b));
    for (let position = from; position <= to; position++) {
      held.add(position);
    }
    return held;
  }

  /** @param {HTMLElement} element */
  #recycle(element) {
    this.#itemObserver.unobserve(element);
    element.remove();
    if (this.#pool.length < POOL_SIZE) {
      this.#pool.push(element);
    }
  }

  // Resizes

  /**
   * After a resize, before paint: renders the new range now when the rendered items no longer
   * cover the viewport (they shrank, or the viewport grew), so that no frame is painted with a
   * blank part; otherwise in the next frame.
   */
  #renderAfterResize() {
    const start = this.#heights.offsetOf(this.#first);
    const end = this.#heights.offsetOf(this.#first + this.#rendered.length);
    const covered =
      this.#rendered.length === 0 ||
      (start <= this.#top && end >= Math.min(this.#heights.total, this.#top + this.#viewportHeight));
    if (covered) {
      this.#scheduleRender();
      return;
    }
    if (this.#frame !== 0) {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
    }
    this.#render();
  }

  /** @param {ResizeObserverEntry[]} entries */
  #handleItemsResize(entries) {
    if (this.#stale) {
      // The rendered elements no longer locate their items: measure them on the next render.
      this.#measureAll = true;
      this.#scheduleRender();
      return;
    }
    this.#syncScroll();
    let changed = false;
    for (const entry of entries) {
      const target = entry.target;
      const position = target instanceof HTMLElement ? this.#rendered.indexOf(target) : -1;
      if (position < 0) {
        continue;
      }
      const height = entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height;
      if (this.#heights.set(this.#first + position, height) !== 0) {
        changed = true;
      }
    }
    if (changed) {
      // Before paint: keep the anchor in place now, render the new range in the next frame.
      this.#viewportHeight = this.clientHeight;
      const total = this.#heights.total;
      this.#top = this.#targetTop(total, this.#viewportHeight);
      this.#applyScroll(total, this.#viewportHeight);
      this.#position();
      this.#renderAfterResize();
    }
  }

  /** @param {ResizeObserverEntry[]} entries */
  #handleHostResize(entries) {
    const size = entries.at(-1)?.contentBoxSize[0];
    if (size === undefined) {
      return;
    }
    if (size.blockSize !== this.#viewportHeight || size.inlineSize !== this.#viewportWidth) {
      // Before paint: take in the scroll position the browser may have clamped, then keep the pin
      // or the anchor in place for the new viewport; render the new range in the next frame.
      this.#syncScroll();
      const viewport = (this.#viewportHeight = this.clientHeight);
      this.#viewportWidth = this.clientWidth;
      const total = this.#heights.total;
      this.#top = this.#targetTop(total, viewport);
      this.#applyScroll(total, viewport);
      this.#position();
      this.#renderAfterResize();
    }
  }
}

/**
 * Scroll direction of the keys that scroll: negative towards the start.
 *
 * @type {Partial<Record<string, number>>}
 */
const KEY_DIRECTIONS = {
  ' ': 1,
  ArrowDown: 1,
  ArrowUp: -1,
  End: 1,
  Home: -1,
  PageDown: 1,
  PageUp: -1,
};

/**
 * An element of an array without holes, in range.
 *
 * @template T
 * @param {readonly T[]} items
 * @param {number} index
 * @return {T}
 */
function itemAt(items, index) {
  return items[index];
}

window.customElements.define('cc-virtualizer', CcVirtualizer);
