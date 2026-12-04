/**
 * Helpers the implementations compared by the benchmarks share.
 *
 * @import { Item, Adapter, AdapterFactory } from './bench.types.js'
 */

/** The class of the element of an item, in every implementation. */
export const ROW_CLASS = 'row';

export function timeout(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function nextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
}

/** Resolves once `element()` returns an element, checked on each frame. */
export async function waitFor(element) {
  for (let frame = 0; frame < 600; frame++) {
    const found = element();
    if (found != null && found !== undefined) {
      return found;
    }
    await nextFrame();
  }
  throw new Error('Element not rendered after 600 frames');
}

/**
 * Whether the user wants to follow the end, for lists without a follow mode of their own, as an
 * application would track it: a wheel or touch scroll towards the start stops following, reaching
 * the end again resumes it. Scroll events alone cannot tell: these lists move the scroll position
 * themselves, asynchronously, as they measure items.
 */
export function followIntent(scroller, enabled) {
  let following = enabled;
  if (enabled) {
    const stop = () => {
      following = false;
    };
    scroller.addEventListener('wheel', (event) => {
      if (event.deltaY < 0) {
        stop();
      }
    });
    scroller.addEventListener('touchmove', stop);
    scroller.addEventListener('scroll', () => {
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
        following = true;
      }
    });
  }
  return () => following;
}

/** Follows the end of a scroller that has no follow mode: on each frame, scrolls to the bottom. */
export function followBottom(scroller, enabled) {
  if (!enabled) {
    return;
  }
  const following = followIntent(scroller, enabled);
  const frame = () => {
    if (!scroller.isConnected) {
      return;
    }
    const bottom = scroller.scrollHeight - scroller.clientHeight;
    if (following() && Math.abs(scroller.scrollTop - bottom) >= 1) {
      scroller.scrollTop = bottom;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
