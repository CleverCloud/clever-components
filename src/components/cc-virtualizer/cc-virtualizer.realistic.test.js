/**
 * Lists close to real use: rows of nested elements, text that wraps, images that load late, rows
 * of very different heights, and a switch between wrapped and unwrapped text.
 */
import { expect } from '@open-wc/testing';
import { CcVirtualizerPinChangeEvent } from './cc-virtualizer.events.js';
import { CcVirtualizer } from './cc-virtualizer.js';
import {
  bottomGap,
  elementOf,
  expectNear,
  ignoreResizeObserverLoopErrors,
  nextFrame,
  settle,
  topItem,
  topOf,
} from './test-helpers.js';

/**
 * @typedef {object} Message
 * @property {string} author
 * @property {number} id
 * @property {{ height: number, width: number }} [image] An attachment, of this size.
 * @property {string[]} tags
 * @property {string} text
 */

const WIDTH = 320;
const HEIGHT = 400;

const STYLES = `
  .message {
    padding: 6px 8px;
    border-bottom: 1px solid #ccc;
    font: 14px/20px sans-serif;
  }
  .message header {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .message .avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
  }
  .message .meta {
    display: flex;
    flex-direction: column;
    font-size: 12px;
    line-height: 14px;
  }
  .message .body p {
    margin: 4px 0 0;
    overflow-wrap: anywhere;
  }
  /* No size until loaded: the row grows when the image arrives. */
  .message .attachment {
    display: block;
    max-width: 100%;
    margin-top: 4px;
  }
  .message footer {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 4px;
  }
  .message .tag {
    padding: 0 4px;
    font-size: 11px;
    line-height: 16px;
    background: #eee;
  }
  cc-virtualizer.nowrap .message .body p {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const WORDS =
  'the quick brown fox jumps over the lazy dog while a very long word like incomprehensibilities wraps'.split(' ');

/**
 * Deterministic pseudo-random numbers (mulberry32).
 *
 * @param {number} seed
 * @return {() => number}
 */
function random(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d_2b_79_f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/**
 * @param {number} count
 * @param {number} [from]
 * @return {Message[]}
 */
function messages(count, from = 0) {
  const next = random(from + 1);
  return Array.from({ length: count }, (_, i) => {
    const words = Math.floor(next() ** 3 * 120) + 1;
    /** @type {Message} */
    const message = {
      author: `user ${Math.floor(next() * 20)}`,
      id: from + i,
      tags: Array.from({ length: Math.floor(next() * 4) }, (__, t) => `tag-${t}`),
      text: Array.from({ length: words }, () => WORDS[Math.floor(next() * WORDS.length)] ?? '').join(' '),
    };
    if (next() < 0.15) {
      message.image = {
        height: 40 + Math.floor(next() * 200),
        width: 100 + Math.floor(next() * 400),
      };
    }
    return message;
  });
}

/** @type {Map<string, string>} */
const imageUrls = new Map();

/**
 * An SVG image of a size, as a blob URL.
 *
 * @param {number} width
 * @param {number} height
 * @return {string}
 */
function imageUrl(width, height) {
  const key = `${width}x${height}`;
  let url = imageUrls.get(key);
  if (url === undefined) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#8ac"/></svg>`;
    url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    imageUrls.set(key, url);
  }
  return url;
}

/**
 * Images whose source is set late, as if they came from the network.
 *
 * @type {Set<Promise<void>>}
 */
const pending = new Set();

/**
 * @param {HTMLImageElement} image
 * @param {string} url
 * @param {number} delay
 */
function loadLater(image, url, delay) {
  /** @type {Promise<void>} */
  const loaded = new Promise((resolve) => {
    image.addEventListener('load', () => resolve(), { once: true });
    image.addEventListener('error', () => resolve(), { once: true });
    setTimeout(() => {
      image.src = url;
    }, delay);
  });
  pending.add(loaded);
  void loaded.then(() => pending.delete(loaded));
}

/**
 * Waits for the images being loaded, then for the list to settle.
 *
 * @param {CcVirtualizer} list
 */
async function imagesLoaded(list) {
  while (pending.size > 0) {
    await Promise.all(pending);
    await settle(list);
  }
  await settle(list);
}

/**
 * @param {string} tag
 * @param {string} className
 * @param {...(Node|string)} children
 * @return {any}
 */
function el(tag, className, ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children);
  return element;
}

/**
 * A message row: header with avatar and meta, text, an optional image, tags.
 *
 * @param {Message} message
 * @return {HTMLElement}
 */
function renderMessage(message) {
  /** @type {HTMLImageElement} */
  const avatar = el('img', 'avatar');
  avatar.alt = '';
  avatar.src = imageUrl(24, 24);
  const body = el('div', 'body', el('p', 'text', message.text));
  if (message.image !== undefined) {
    /** @type {HTMLImageElement} */
    const image = el('img', 'attachment');
    image.alt = '';
    loadLater(image, imageUrl(message.image.width, message.image.height), 20 + (message.id % 5) * 15);
    body.append(el('figure', 'figure', image));
  }
  /** @type {HTMLElement} */
  const row = el(
    'article',
    'message',
    el(
      'header',
      'header',
      avatar,
      el('div', 'meta', el('span', 'author', message.author), el('time', 'time', `#${message.id}`)),
    ),
    body,
    el('footer', 'tags', ...message.tags.map((tag) => el('span', 'tag', tag))),
  );
  row.dataset.id = String(message.id);
  return row;
}

/**
 * @param {(list: CcVirtualizer) => void} [setup]
 * @return {Promise<CcVirtualizer>}
 */
async function createList(setup = () => {}) {
  const list = new CcVirtualizer();
  list.style.cssText = `height: ${HEIGHT}px; width: ${WIDTH}px;`;
  list.renderItem = renderMessage;
  setup(list);
  document.body.append(list);
  await imagesLoaded(list);
  return list;
}

/**
 * Scrolls by steps, checking that the content moves by exactly the scrolled distance: the row at
 * the top of the view after a step was, before it, `step` pixels lower. That row is the anchor:
 * rows above it may be measured or grow (images), its own growth only pushes the rows below.
 *
 * @param {CcVirtualizer} list
 * @param {number} steps
 * @param {number} step
 */
async function expectSmoothScroll(list, steps, step) {
  for (let i = 0; i < steps; i++) {
    const listTop = list.getBoundingClientRect().top;
    const tops = new Map(
      [...list.children].map((child) => [child.getAttribute('data-id'), child.getBoundingClientRect().top - listTop]),
    );
    list.scrollTop += step;
    await settle(list);
    const now = topItem(list);
    const before = tops.get(String(now.id));
    expect(before).to.not.equal(undefined);
    expectNear(now.top, (before ?? Number.NaN) - step);
  }
}

/** @type {HTMLStyleElement} */
let style;

before(() => {
  style = document.createElement('style');
  style.textContent = STYLES;
  document.head.append(style);
});

after(() => {
  style.remove();
});

/** @type {() => void} */
let restoreOnError;

before(() => {
  restoreOnError = ignoreResizeObserverLoopErrors();
});

after(() => {
  restoreOnError();
});

afterEach(() => {
  for (const list of document.querySelectorAll('cc-virtualizer')) {
    list.remove();
  }
});

describe('rows of nested elements, wrapped text and late images', () => {
  it('renders rows of very different heights', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    const heights = [...list.children].map((child) => child.getBoundingClientRect().height);
    expect(Math.max(...heights)).to.be.above(2 * Math.min(...heights));
    // Every row is a nested structure.
    expect(list.firstElementChild?.querySelectorAll('*').length).to.be.above(6);
  });

  it('wraps long text: a row is as high as its text', async () => {
    const list = await createList((l) => {
      l.items = [
        { author: 'a', id: 0, tags: [], text: 'short' },
        { author: 'b', id: 1, tags: [], text: WORDS.join(' ').repeat(4) },
      ];
    });
    const short = elementOf(list, 0)?.querySelector('p')?.getBoundingClientRect().height ?? 0;
    const long = elementOf(list, 1)?.querySelector('p')?.getBoundingClientRect().height ?? 0;
    expect(long).to.be.above(3 * short);
    expectNear(topOf(list, 1), elementOf(list, 0)?.getBoundingClientRect().height ?? 0);
  });

  it('scrolls to any row exactly, once its images are loaded', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    for (const index of [700, 3, 1200]) {
      list.scrollToIndex(index);
      await imagesLoaded(list);
      expectNear(topOf(list, index), 0);
    }
    // The last row cannot be at the top: aligned at the bottom.
    list.scrollToIndex(1999, { block: 'end' });
    await imagesLoaded(list);
    expectNear(bottomGap(list, 1999), 0);
  });

  it('moves the content by the scrolled distance, without jumps', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    list.scrollToIndex(1000);
    await imagesLoaded(list);
    // Through rows never rendered before: estimated, then measured on the way.
    await expectSmoothScroll(list, 15, 137);
    await expectSmoothScroll(list, 15, -151);
  });

  it('keeps the view in place while images load above it', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    // Jump among rows never rendered: their images load after the first render.
    list.scrollToIndex(1500);
    await settle(list);
    const before = topItem(list);
    await imagesLoaded(list);
    expectNear(topOf(list, before.id), before.top);
  });

  it('follows the end while the images of the last rows load', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = messages(200);
    });
    for (let batch = 0; batch < 10; batch++) {
      list.pushAll(messages(5, 200 + batch * 5));
      await nextFrame();
    }
    await imagesLoaded(list);
    expect(list.pinned).to.equal(true);
    expectNear(bottomGap(list, 249), 0);
  });
});

describe('switching between wrapped and unwrapped text', () => {
  it('keeps the item at the top of the view in place', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    list.scrollToIndex(800);
    await imagesLoaded(list);
    // Partly scrolled into the top row.
    list.scrollTop += 9;
    await settle(list);
    const before = topItem(list);
    for (let i = 0; i < 4; i++) {
      list.classList.toggle('nowrap');
      await settle(list);
      expect(topItem(list).id).to.equal(before.id);
      expectNear(topOf(list, before.id), before.top);
    }
  });

  it('measures again, on the way, the rows measured with the other wrapping', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    list.scrollToIndex(300);
    await imagesLoaded(list);
    // Measure rows 300 to about 400 while wrapped.
    await expectSmoothScroll(list, 20, 150);
    list.scrollToIndex(300);
    await settle(list);
    list.classList.add('nowrap');
    await settle(list);
    // The same rows, now unwrapped: no jump either.
    await expectSmoothScroll(list, 20, 150);
    list.scrollToIndex(350);
    await settle(list);
    expectNear(topOf(list, 350), 0);
  });

  it('keeps following the end', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = messages(500);
    });
    for (let i = 0; i < 4; i++) {
      list.classList.toggle('nowrap');
      list.pushAll(messages(3, 500 + i * 3));
      await settle(list);
      expect(list.pinned).to.equal(true);
      expectNear(bottomGap(list, 500 + i * 3 + 2), 0);
    }
    await imagesLoaded(list);
    expectNear(bottomGap(list, 511), 0);
  });

  it('keeps following the end while the window is resized', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = messages(500);
    });
    // Resizing a window changes the width, and often the height too (a header that wraps).
    /** @type {Array<[number, number]>} */
    const sizes = [
      [600, HEIGHT],
      [200, HEIGHT - 40],
      [450, HEIGHT + 60],
      [250, HEIGHT + 120],
      [700, HEIGHT - 80],
      [WIDTH, HEIGHT],
    ];
    for (const [width, height] of sizes) {
      list.style.width = `${width}px`;
      list.style.height = `${height}px`;
      list.pushAll(messages(2, 1000 + width));
      await settle(list);
      expect(list.pinned).to.equal(true);
      expectNear(bottomGap(list, 1000 + width + 1), 0);
    }
  });

  it('keeps following the end through many small resizes, frame after frame', async () => {
    const list = await createList((l) => {
      l.pin = 'end';
      l.items = messages(500);
    });
    /** @type {boolean[]} */
    const changes = [];
    list.addEventListener(CcVirtualizerPinChangeEvent.TYPE, (event) => {
      changes.push(/** @type {CcVirtualizerPinChangeEvent} */ (event).detail);
    });
    // A window dragged wider then narrower: one size per frame.
    for (let step = 0; step < 60; step++) {
      const phase = step < 30 ? step : 60 - step;
      list.style.width = `${WIDTH + phase * 10}px`;
      list.style.height = `${HEIGHT + (phase % 7) * 15}px`;
      await nextFrame();
    }
    await settle(list);
    expect(changes).to.deep.equal([]);
    expect(list.pinned).to.equal(true);
    expectNear(bottomGap(list, 499), 0);
  });

  it('keeps the view when the width changes the wrapping', async () => {
    const list = await createList((l) => {
      l.items = messages(2000);
    });
    list.scrollToIndex(1200);
    await imagesLoaded(list);
    const before = topItem(list);
    for (const width of [600, 200, WIDTH]) {
      list.style.width = `${width}px`;
      await settle(list);
      expect(topItem(list).id).to.equal(before.id);
      expectNear(topOf(list, before.id), before.top);
    }
  });
});
