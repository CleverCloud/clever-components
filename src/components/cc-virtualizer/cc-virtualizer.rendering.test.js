import { expect } from '@open-wc/testing';
import { CcVirtualizerPinChangeEvent, CcVirtualizerRangeChangeEvent } from './cc-virtualizer.events.js';
import { CcVirtualizer } from './cc-virtualizer.js';
import {
  bottomGap,
  elementOf,
  expectNear,
  ignoreResizeObserverLoopErrors,
  nextFrame,
  settle,
  topOf,
} from './test-helpers.js';

/**
 * @import { VirtualizerRange } from './cc-virtualizer.types.js'
 * @typedef {{ height: number, id: number }} Item
 */

const VIEWPORT = 300;

/**
 * Items of varied heights, from 20 to 60 pixels.
 *
 * @param {number} count
 * @param {number} [from]
 * @return {Item[]}
 */
function items(count, from = 0) {
  return Array.from({ length: count }, (_, i) => ({
    height: 20 + ((from + i) % 5) * 10,
    id: from + i,
  }));
}

/**
 * @param {Item} item
 * @param {number} _index
 * @param {HTMLElement|undefined} recycled
 * @return {HTMLElement}
 */
function renderItem(item, _index, recycled) {
  const element = recycled ?? document.createElement('div');
  element.dataset.id = String(item.id);
  element.style.height = `${item.height}px`;
  element.textContent = `item ${item.id}`;
  return element;
}

/**
 * @param {(list: CcVirtualizer) => void} [setup]
 * @return {Promise<CcVirtualizer>}
 */
async function createList(setup = () => {}) {
  const list = new CcVirtualizer();
  list.style.height = `${VIEWPORT}px`;
  list.style.width = '300px';
  list.renderItem = renderItem;
  setup(list);
  document.body.append(list);
  await settle(list);
  return list;
}

/** A minimal spy, counting its calls. */
function spy() {
  const fn = () => {
    fn.callCount++;
  };
  fn.callCount = 0;
  return fn;
}

/** @type {() => void} */
let restoreOnError;

before(() => {
  restoreOnError = ignoreResizeObserverLoopErrors();
});

after(() => {
  restoreOnError();
});

afterEach(() => {
  document.body.replaceChildren();
});

describe('rendering', () => {
  it('renders only the items in view and the overscan', async () => {
    const list = await createList((l) => {
      l.items = items(10_000);
    });
    expect(list.length).to.equal(10_000);
    // 300px of viewport and 200px of overscan, items of 20 to 60px.
    expect(list.children.length).to.be.above(VIEWPORT / 60);
    expect(list.children.length).to.be.below((VIEWPORT + 200) / 20 + 2);
    expect(topOf(list, 0)).to.equal(0);
    expect(list.visibleRange.first).to.equal(0);
  });

  it('is focusable, to scroll with the keyboard', async () => {
    const list = await createList();
    expect(list.tabIndex).to.equal(0);
  });

  it('renders strings by default', async () => {
    const list = new CcVirtualizer();
    list.style.height = '100px';
    list.items = ['a', 'b'];
    document.body.append(list);
    await nextFrame();
    await list.updateComplete;
    expect([...list.children].map((child) => child.textContent)).to.deep.equal(['a', 'b']);
  });

  it('measures items itself, so offsets match the real heights', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(500);
    await settle(list);
    expect(topOf(list, 500)).to.be.closeTo(0, 0.5);
    expect(topOf(list, 501)).to.be.closeTo(items(1, 500)[0]?.height ?? 0, 0.5);
  });

  it('aligns items at the end or the center', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(300, { block: 'end' });
    await settle(list);
    expect(bottomGap(list, 300)).to.be.closeTo(0, 0.5);
    list.scrollToIndex(600, { block: 'center' });
    await settle(list);
    const top = topOf(list, 600) ?? Number.NaN;
    const height = items(1, 600)[0]?.height ?? 0;
    expect(top + height / 2).to.be.closeTo(VIEWPORT / 2, 0.5);
  });

  it('keeps the visible items in place when an item above them grows', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(100);
    await settle(list);
    const above = elementOf(list, 98);
    expect(above).to.not.equal(undefined);
    above?.style.setProperty('height', '200px');
    await settle(list);
    expect(topOf(list, 100)).to.be.closeTo(0, 0.5);
  });

  it('keeps in place the item that ends up at the top when the one above it shrinks', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(54);
    await settle(list);
    // 10 pixels into item 54, 60 pixels high.
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: 10 }));
    list.scrollTop += 10;
    await settle(list);
    expectNear(topOf(list, 54), -10);
    // Item 54 shrinks to 5 pixels, above the top of the view: item 55 is now at the top.
    elementOf(list, 54)?.style.setProperty('height', '5px');
    await settle(list);
    expectNear(topOf(list, 55), -5);
    // Item 54 grows again, out of view: item 55 stays where it is.
    elementOf(list, 54)?.style.setProperty('height', '60px');
    await settle(list);
    expectNear(topOf(list, 55), -5);
  });

  it('re-renders an item on refresh', async () => {
    const list = await createList((l) => {
      l.items = items(10);
    });
    const item = list.at(2);
    if (item !== undefined) {
      item.height = 100;
    }
    list.refresh(2);
    await settle(list);
    expect(elementOf(list, 2)?.getBoundingClientRect().height).to.equal(100);
    expect(topOf(list, 3)).to.be.closeTo((topOf(list, 2) ?? 0) + 100, 0.5);
  });

  it('dispatches cc-virtualizer-range-change', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    /** @type {VirtualizerRange[]} */
    const ranges = [];
    list.addEventListener(CcVirtualizerRangeChangeEvent.TYPE, (event) => {
      ranges.push(/** @type {CcVirtualizerRangeChangeEvent} */ (event).detail);
    });
    list.scrollToIndex(400);
    await settle(list);
    expect(ranges.at(-1)?.first).to.equal(400);
    expect(ranges.at(-1)?.last).to.be.above(400);
  });
});

describe('first render and resizes', () => {
  it('renders the first items given to a connected empty list before the next frame', async () => {
    const list = await createList();
    list.items = items(1000);
    // A microtask: no animation frame in between.
    await Promise.resolve();
    expect(list.children.length).to.be.above(0);
    expect(topOf(list, 0)).to.equal(0);
  });

  it('applies a releasePin made in the same task before rendering the first items', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
    });
    list.items = items(1000);
    list.releasePin();
    await Promise.resolve();
    expect(list.scrollTop).to.equal(0);
    expect(topOf(list, 0)).to.equal(0);
  });

  it('fills the viewport in the frame where items shrink, not a frame later', async () => {
    // Text items: their height depends on the width, they shrink when the list widens.
    const list = new CcVirtualizer();
    list.style.height = `${VIEWPORT}px`;
    list.style.width = '100px';
    list.style.font = '10px/10px monospace';
    list.renderItem = (id, _index, recycled) => {
      const element = recycled ?? document.createElement('div');
      element.dataset.id = String(id);
      element.textContent = `${id} ${'word '.repeat(40)}`;
      return element;
    };
    list.items = Array.from({ length: 1000 }, (_, i) => i);
    document.body.append(list);
    await settle(list);

    list.style.width = '1000px';
    // The frame where the list resizes: its observers run after the animation frame callbacks.
    await nextFrame();
    // The next frame starts with what was painted: the rendered items cover the viewport.
    await nextFrame();
    const bottom = Math.max(...[...list.children].map((child) => child.getBoundingClientRect().bottom));
    expect(bottom).to.be.at.least(list.getBoundingClientRect().bottom - 1);
  });
});

/**
 * Items of 30 pixels: the rendered window keeps its size as it scrolls.
 *
 * @param {number} count
 * @return {Item[]}
 */
function even(count) {
  return Array.from({ length: count }, (_, id) => ({ height: 30, id }));
}

/**
 * A list that reuses its elements by position, with 1,000 items of 30 pixels.
 *
 * @param {Document|ShadowRoot} [root]
 * @return {Promise<CcVirtualizer>}
 */
async function positional(root = document) {
  const list = new CcVirtualizer();
  list.style.height = `${VIEWPORT}px`;
  list.style.width = '300px';
  list.recycle = 'position';
  list.renderItem = (item, index, recycled) => {
    const element = renderItem(item, index, recycled);
    element.tabIndex = -1;
    return element;
  };
  list.items = even(1000);
  (root instanceof Document ? root.body : root).append(list);
  await settle(list);
  return list;
}

describe('recycle by position', () => {
  it('is set by the recycle attribute', () => {
    const list = new CcVirtualizer();
    expect(list.recycle).to.equal('item');
    list.setAttribute('recycle', 'position');
    expect(list.recycle).to.equal('position');
  });

  it('shows the scrolled items in the same elements, without moving them in the DOM', async () => {
    const list = await positional();
    // Away from the start, where the window has no overscan above it yet.
    list.scrollTop = 3000;
    await settle(list);
    const before = [...list.children];
    /** @type {MutationRecord[]} */
    const mutations = [];
    const observer = new MutationObserver((records) => mutations.push(...records));
    observer.observe(list, { childList: true });
    list.scrollTop = 3300;
    await settle(list);
    observer.disconnect();
    expect(mutations).to.have.lengthOf(0);
    expect([...list.children]).to.have.ordered.members(before);
    expect(topOf(list, 110)).to.equal(0);
  });

  it('keeps the element holding the focus with its item', async () => {
    const list = await positional();
    list.scrollTop = 3000;
    await settle(list);
    const focused = elementOf(list, 103);
    focused?.focus();
    list.scrollTop = 3060;
    await settle(list);
    expect(document.activeElement).to.equal(focused);
    expect(focused?.dataset.id).to.equal('103');
    expect(topOf(list, 102)).to.equal(0);
    expect(topOf(list, 103)).to.equal(30);
  });

  it('keeps the elements of a text selection with their items', async () => {
    const list = await positional();
    list.scrollTop = 3000;
    await settle(list);
    const range = document.createRange();
    range.setStart(elementOf(list, 104)?.firstChild ?? list, 2);
    range.setEnd(elementOf(list, 106)?.firstChild ?? list, 3);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
    const text = document.getSelection()?.toString();
    list.scrollTop = 3090;
    await settle(list);
    expect(document.getSelection()?.toString()).to.equal(text);
    expect(topOf(list, 104)).to.equal(30);
  });

  it('keeps the elements of a text selection with their items in a shadow root', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const list = await positional(host.attachShadow({ mode: 'open' }));
    list.scrollTop = 3000;
    await settle(list);
    const selection = document.getSelection();
    selection?.setBaseAndExtent(
      elementOf(list, 104)?.firstChild ?? list,
      2,
      elementOf(list, 106)?.firstChild ?? list,
      3,
    );
    const text = selection?.toString();
    expect(text).to.not.equal('');
    list.scrollTop = 3090;
    await settle(list);
    expect(selection?.toString()).to.equal(text);
  });
});

describe('data changes', () => {
  it('appends items without moving the view', async () => {
    const list = await createList((l) => {
      l.items = items(100);
    });
    list.scrollToIndex(50);
    await settle(list);
    list.push(...items(100, 100));
    await settle(list);
    expect(list.length).to.equal(200);
    expect(topOf(list, 50)).to.be.closeTo(0, 0.5);
  });

  it('keeps measurements when the items array is extended', async () => {
    const list = await createList((l) => {
      l.items = items(100);
    });
    const rendered = [...list.children];
    list.items = [...list.items, ...items(100, 100)];
    await settle(list);
    expect(list.length).to.equal(200);
    // Same items: the elements are kept.
    expect(list.children[0]).to.equal(rendered[0]);
  });

  it('keeps the view when the first items are removed', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(500);
    await settle(list);
    list.removeFirst(100);
    await settle(list);
    expect(list.length).to.equal(900);
    expect(list.at(0)?.id).to.equal(100);
    expect(topOf(list, 500)).to.be.closeTo(0, 0.5);
  });

  it('moves the visible range with the items removed from the front, before the next render', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(500);
    await settle(list);
    const { first, last } = list.visibleRange;
    list.removeFirst(100);
    expect(list.visibleRange).to.deep.equal({ first: first - 100, last: last - 100 });
    await settle(list);
    expect(list.visibleRange).to.deep.equal({ first: first - 100, last: last - 100 });
  });

  it('keeps at most maxItems', async () => {
    const list = await createList((l) => {
      l.maxItems = 100;
    });
    list.pushAll(items(250));
    await settle(list);
    expect(list.length).to.equal(100);
    expect(list.at(0)?.id).to.equal(150);
    expect(list.getAttribute('max-items')).to.equal(null);
    list.setAttribute('max-items', '50');
    expect(list.length).to.equal(50);
  });

  it('inserts and removes items in the middle', async () => {
    const list = await createList((l) => {
      l.items = items(20);
    });
    const removed = list.splice(2, 3, ...items(2, 100));
    await settle(list);
    expect(removed.map((item) => item.id)).to.deep.equal([2, 3, 4]);
    expect(list.items.map((item) => item.id).slice(0, 6)).to.deep.equal([0, 1, 100, 101, 5, 6]);
    expect([...list.children].map((child) => child.getAttribute('data-id')).slice(0, 6)).to.deep.equal([
      '0',
      '1',
      '100',
      '101',
      '5',
      '6',
    ]);
  });

  it('prepends items', async () => {
    const list = await createList((l) => {
      l.items = items(20, 10);
    });
    list.unshift(...items(10));
    await settle(list);
    expect(list.at(0)?.id).to.equal(0);
    expect(list.length).to.equal(30);
  });

  it('empties', async () => {
    const list = await createList((l) => {
      l.items = items(20);
    });
    list.clear();
    await settle(list);
    expect(list.length).to.equal(0);
    expect(list.children.length).to.equal(0);
  });
});

describe('pinning', () => {
  it('follows the end while items stream in', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
    });
    expect(list.pinned).to.equal(true);
    for (let batch = 0; batch < 20; batch++) {
      for (let i = 0; i < 50; i++) {
        list.push(...items(1, batch * 50 + i));
      }
      await nextFrame();
    }
    await settle(list);
    expect(list.length).to.equal(1000);
    expect(bottomGap(list, 999)).to.be.closeTo(0, 0.5);
    expect(list.children.length).to.be.below((VIEWPORT + 200) / 20 + 2);
  });

  it('is released by a user scroll towards the start, and pinned again at the end', async () => {
    const list = await createList((l) => {
      l.setAttribute('pin', 'end');
      l.items = items(1000);
    });
    expect(bottomGap(list, 999)).to.be.closeTo(0, 0.5);
    /** @type {boolean[]} */
    const changes = [];
    list.addEventListener(CcVirtualizerPinChangeEvent.TYPE, (event) => {
      changes.push(/** @type {CcVirtualizerPinChangeEvent} */ (event).detail);
    });

    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    list.scrollTop -= 100;
    await settle(list);
    expect(list.pinned).to.equal(false);
    expect(changes).to.deep.equal([false]);

    // New items do not move the view.
    const visible = list.visibleRange.first;
    const top = topOf(list, visible);
    list.pushAll(items(100, 1000));
    await settle(list);
    expect(list.visibleRange.first).to.equal(visible);
    expect(topOf(list, visible)).to.be.closeTo(top ?? Number.NaN, 0.5);

    // Back to the end.
    list.scrollTop = list.scrollHeight;
    await settle(list);
    expect(list.pinned).to.equal(true);
    expect(changes).to.deep.equal([false, true]);
    list.pushAll(items(10, 1100));
    await settle(list);
    expect(bottomGap(list, 1109)).to.be.closeTo(0, 0.5);
  });

  it('keeps an item scrolled into view from a key whose default action is prevented', async () => {
    const list = await createList((l) => {
      l.setAttribute('pin', 'end');
      l.items = items(1000);
    });
    // The page handles the key itself, before the list: it prevents the scroll, and scrolls an item into view.
    list.addEventListener(
      'keydown',
      (event) => {
        event.preventDefault();
        list.scrollToIndex(500);
      },
      { capture: true },
    );
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    await settle(list);
    expect(topOf(list, 500)).to.be.closeTo(0, 0.5);
  });

  it('stays pinned when a short list cannot scroll', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(3);
    });
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    expect(list.pinned).to.equal(true);
    list.pushAll(items(100, 3));
    await settle(list);
    expect(bottomGap(list, 102)).to.be.closeTo(0, 0.5);
  });

  it('is pinned again by a scroll towards the end that stops near it', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(1000);
    });
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    list.scrollTop -= 500;
    await settle(list);
    expect(list.pinned).to.equal(false);
    // Down to 10px from the end: within the default threshold of 24px.
    list.scrollTop = list.scrollHeight - list.clientHeight - 10;
    await settle(list);
    expect(list.pinned).to.equal(true);
    expect(bottomGap(list, 999)).to.be.closeTo(0, 0.5);
  });

  // Also checks that the scroll height is the list's: WebKit counted the items at their position
  // before their last transform, letting the user scroll past the end and pin again.
  it('is not pinned again by a scroll towards the end that stops before the threshold', async () => {
    const list = await createList((l) => {
      l.setAttribute('pin', 'end');
      l.setAttribute('pin-threshold', '5');
      l.items = items(1000);
    });
    expect(list.pinThreshold).to.equal(5);
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    list.scrollTop -= 500;
    await settle(list);
    list.scrollTop = list.scrollHeight - list.clientHeight - 10;
    await settle(list);
    expect(list.pinned).to.equal(false);
  });

  it('stays released when the user scrolls away inside the threshold', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(1000);
    });
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -10 }));
    list.scrollTop -= 10;
    await settle(list);
    expect(list.pinned).to.equal(false);
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -5 }));
    list.scrollTop -= 5;
    await settle(list);
    expect(list.pinned).to.equal(false);
    list.pushAll(items(10, 1000));
    await settle(list);
    expect(list.pinned).to.equal(false);
  });

  it('is released by a scroll from the scrollbar', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(1000);
    });
    list.scrollTop = 1000;
    await settle(list);
    expect(list.pinned).to.equal(false);
  });

  it('is released by releasePin', async () => {
    const onChange = spy();
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(1000);
      l.addEventListener(CcVirtualizerPinChangeEvent.TYPE, onChange);
    });
    list.releasePin();
    expect(list.pinned).to.equal(false);
    list.pushAll(items(100, 1000));
    await settle(list);
    expect(bottomGap(list, 999)).to.be.closeTo(0, 0.5);
    list.pinTo();
    await settle(list);
    expect(bottomGap(list, 1099)).to.be.closeTo(0, 0.5);
    // Released, then pinned again.
    expect(onChange.callCount).to.equal(2);
  });

  it('pins to the start while items are prepended', async () => {
    const list = await createList((l) => {
      l.pin = 'start';
      l.items = items(100, 100);
    });
    list.unshift(...items(100));
    await settle(list);
    expect(topOf(list, 0)).to.be.closeTo(0, 0.5);
  });

  it('pins an item until the user scrolls', async () => {
    const list = await createList((l) => {
      l.items = items(1000);
    });
    list.scrollToIndex(500, { block: 'center', pin: true });
    await settle(list);
    expect(list.pinned).to.equal(true);
    const element = elementOf(list, 499);
    element?.style.setProperty('height', '120px');
    await settle(list);
    const top = topOf(list, 500) ?? Number.NaN;
    expect(top + (items(1, 500)[0]?.height ?? 0) / 2).to.be.closeTo(VIEWPORT / 2, 0.5);
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: 50 }));
    expect(list.pinned).to.equal(false);
  });

  it('keeps following the end while hidden, as in a tab not shown', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(100);
    });
    // Hidden, the list has no scroll position: the browser resets it, the user did not scroll.
    list.style.display = 'none';
    for (let batch = 0; batch < 10; batch++) {
      list.pushAll(items(10, 100 + batch * 10));
      await nextFrame();
    }
    await settle(list);
    list.style.display = '';
    await settle(list);
    expect(list.pinned).to.equal(true);
    expect(bottomGap(list, 199)).to.be.closeTo(0, 0.5);
  });

  it('keeps a released view in place while hidden', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(1000);
    });
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -500 }));
    list.scrollTop -= 500;
    await settle(list);
    const visible = list.visibleRange.first;
    const top = topOf(list, visible);
    list.style.display = 'none';
    await settle(list);
    list.style.display = '';
    await settle(list);
    expect(list.pinned).to.equal(false);
    expect(topOf(list, visible)).to.be.closeTo(top ?? Number.NaN, 0.5);
  });

  it('is pinned again when emptied: the new items are followed', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(1000);
    });
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    list.scrollTop -= 100;
    await settle(list);
    expect(list.pinned).to.equal(false);
    // An empty list has nothing to scroll: the user could not pin it again.
    list.clear();
    expect(list.pinned).to.equal(true);
    list.pushAll(items(100, 1000));
    await settle(list);
    expect(bottomGap(list, 1099)).to.be.closeTo(0, 0.5);
  });
});

describe('huge lists', () => {
  it('scrolls through more items than the browser scroll height allows', async () => {
    const count = 2_000_000;
    const list = await createList((l) => {
      l.items = items(count);
    });
    // The estimate is about 40px: 80 million pixels.
    expect(list.scrollHeight).to.be.at.most(250_000);

    list.scrollToIndex(count - 1, { block: 'end' });
    await settle(list);
    expect(bottomGap(list, count - 1)).to.be.closeTo(0, 0.5);

    list.scrollToIndex(1_234_567);
    await settle(list);
    expect(topOf(list, 1_234_567)).to.be.closeTo(0, 0.5);

    // A small user scroll moves the content by the same distance.
    list.scrollTop += 30;
    await settle(list);
    expect(topOf(list, 1_234_567)).to.be.closeTo(-30, 0.5);
  });

  it('follows the end of a huge list', async () => {
    const count = 2_000_000;
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = items(count);
    });
    expect(bottomGap(list, count - 1)).to.be.closeTo(0, 0.5);
    list.pushAll(items(1000, count));
    await settle(list);
    expect(list.pinned).to.equal(true);
    expect(bottomGap(list, count + 999)).to.be.closeTo(0, 0.5);
  });
});
