/**
 * @import { CcVirtualizer } from './cc-virtualizer.js'
 */

/** Waits for the next animation frame. */
export async function nextFrame() {
  await new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
}

/** Waits for the end of the current frame: after layout, resize observations and paint. */
export async function endOfFrame() {
  await nextFrame();
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

/**
 * Waits for the list to settle: renders, measures, resize observations and scroll events. Ends
 * after a frame, as painted, rather than in the animation frame callbacks, before the resize
 * observations.
 *
 * @param {CcVirtualizer<any>} list
 */
export async function settle(list) {
  for (let i = 0; i < 3; i++) {
    await endOfFrame();
    await list.updateComplete;
  }
}

/**
 * The rendered element of an item, from its `data-id`.
 *
 * @param {CcVirtualizer<any>} list
 * @param {number} id
 * @return {HTMLElement|undefined}
 */
export function elementOf(list, id) {
  return /** @type {HTMLElement|undefined} */ (
    [...list.children].find((child) => child instanceof HTMLElement && child.dataset.id === String(id))
  );
}

/**
 * Position of an item's top relative to the list's viewport top.
 *
 * @param {CcVirtualizer<any>} list
 * @param {number} id
 * @return {number|undefined}
 */
export function topOf(list, id) {
  const element = elementOf(list, id);
  return element === undefined ? undefined : element.getBoundingClientRect().top - list.getBoundingClientRect().top;
}

/**
 * Distance from an item's bottom to the list's viewport bottom.
 *
 * @param {CcVirtualizer<any>} list
 * @param {number} id
 * @return {number|undefined}
 */
export function bottomGap(list, id) {
  const element = elementOf(list, id);
  return element === undefined
    ? undefined
    : list.getBoundingClientRect().bottom - element.getBoundingClientRect().bottom;
}

/**
 * `data-id` of the rendered elements, in DOM order.
 *
 * @param {CcVirtualizer<any>} list
 * @return {number[]}
 */
export function renderedIds(list) {
  return [...list.children].map((child) => Number(child.getAttribute('data-id')));
}

/**
 * The item shown at the top of the viewport: its id and its top.
 *
 * @param {CcVirtualizer<any>} list
 * @return {{ id: number, top: number }}
 */
export function topItem(list) {
  const top = list.getBoundingClientRect().top;
  for (const child of list.children) {
    const rect = child.getBoundingClientRect();
    if (rect.bottom > top + 0.5) {
      return { id: Number(child.getAttribute('data-id')), top: rect.top - top };
    }
  }
  return { id: Number.NaN, top: Number.NaN };
}

/**
 * Positions within a pixel: browsers round scroll positions to device pixels.
 *
 * @param {number|undefined} actual
 * @param {number|undefined} expected
 */
export function expectNear(actual, expected) {
  if (actual === undefined || expected === undefined || Math.abs(actual - expected) >= 1) {
    throw new Error(`Expected ${String(actual)} to be within 1px of ${String(expected)}`);
  }
}

/**
 * Ignores the "ResizeObserver loop completed with undelivered notifications" error until the returned function is
 * called. The browser reports it when a resize observer callback changes sizes again, which the list does on purpose;
 * it is benign, and Vitest's browser mode (where these tests come from) ignores it, but mocha turns it into a failure.
 *
 * @return {() => void} Restores the previous error handler.
 */
export function ignoreResizeObserverLoopErrors() {
  const original = window.onerror;
  window.onerror = function (message, ...rest) {
    if (typeof message === 'string' && message.includes('ResizeObserver loop')) {
      return true;
    }
    return original != null ? original.call(this, message, ...rest) : false;
  };
  return () => {
    window.onerror = original;
  };
}
