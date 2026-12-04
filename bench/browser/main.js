/**
 * Benchmark scenarios, run in the page by `bench/run.js` through `window.bench`.
 *
 * @import { Adapter, BenchApi, Item, Metrics, MountParams, PinParams, ResizeParams, Run, ScrollParams, StreamParams } from './bench.types.js'
 */

import { nextFrame, ROW_CLASS } from './adapter.js';
import { ADAPTERS } from './adapters.js';
import * as gc from './gc.js';
import { makeLogs } from './memory.js';

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor'.split(' ');

/**
 * A log line of 1 to about 4 wrapped lines. Built with `join`: a flat string, unlike a
 * concatenation whose rope V8 flattens later, which would shrink the heap during a measure.
 */
function makeItem(id) {
  const words = 4 + ((id * 7919) % 60);
  const parts = [new Date(1_700_000_000_000 + id * 37).toISOString(), `[${id}]`];
  for (let i = 0; i < words; i++) {
    parts.push(WORDS[(id + i * 31) % WORDS.length] ?? '');
  }
  return { id, text: parts.join(' ') };
}

function makeItems(count, from = 0) {
  return Array.from({ length: count }, (_, i) => makeItem(from + i));
}

function host() {
  const element = document.querySelector('#host');
  if (element == null) {
    throw new Error('No #host element');
  }
  return element;
}

/** The selector of the item elements of the mounted implementation. */
let rowSelector = `.${ROW_CLASS}`;

async function adapter(impl, items, follow) {
  // Implementations from outside this repository, given with `--adapters` to the runner.
  const load = ADAPTERS[impl];
  if (load === undefined) {
    throw new Error(`Unknown implementation: ${impl}`);
  }
  const created = await (await load())(host(), items, follow);
  rowSelector = created.rowSelector ?? `.${ROW_CLASS}`;
  return created;
}

/** Elements in the page, those in shadow roots included (components that render in theirs). */
function domNodes(root = document) {
  let count = 0;
  for (const element of root.querySelectorAll('*')) {
    count += 1 + (element.shadowRoot == null ? 0 : domNodes(element.shadowRoot));
  }
  return count;
}

function percentile(values, fraction) {
  if (values.length === 0) {
    return Number.NaN;
  }
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] ?? Number.NaN;
}

/** Frame statistics, from the intervals between animation frames. */
function frameMetrics(intervals) {
  const total = intervals.reduce((sum, interval) => sum + interval, 0);
  return {
    fps: (intervals.length * 1000) / total,
    frameMax: Math.max(...intervals),
    frameP50: percentile(intervals, 0.5),
    frameP95: percentile(intervals, 0.95),
    // Frames that took longer than two 60 Hz frames.
    longFrames: intervals.filter((interval) => interval > 33.4).length,
  };
}

/** Records the interval between frames until stopped. */
function frameRecorder() {
  const intervals = [];
  let running = true;
  let last = performance.now();
  const frame = (now) => {
    if (!running) {
      return;
    }
    intervals.push(now - last);
    last = now;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame((now) => {
    last = now;
    requestAnimationFrame(frame);
  });
  return {
    stop: () => {
      running = false;
      return intervals;
    },
  };
}

/**
 * Pushes items at a rate, like network reads: a timer task every millisecond or so, with the items
 * due by then. A message loop would starve the rendering of some browsers (Firefox).
 */
function stream(list, rate, from = 0) {
  let pushed = 0;
  let pushTime = 0;
  let running = true;
  let paused = false;
  let start = performance.now();
  const tick = () => {
    if (!running) {
      return;
    }
    if (paused) {
      setTimeout(tick, 1);
      return;
    }
    const due = Math.floor(((performance.now() - start) * rate) / 1000) - pushed;
    if (due > 0) {
      const items = makeItems(due, from + pushed);
      const before = performance.now();
      list.push(items);
      pushTime += performance.now() - before;
      pushed += due;
    }
    setTimeout(tick, 1);
  };
  setTimeout(tick, 1);
  let pausedAt = 0;
  return {
    pause: () => {
      paused = true;
      pausedAt = performance.now();
    },
    pushed: () => pushed,
    pushTime: () => pushTime,
    resume: () => {
      // The time paused does not count: no burst of the items due meanwhile.
      start += performance.now() - pausedAt;
      paused = false;
    },
    stop: () => {
      running = false;
    },
  };
}

/**
 * Whether the list shows the last item at the end, checked with the stream paused for a few
 * frames: an item pushed since the last frame is not rendered yet, whatever the list.
 */
async function followsEnd(list, pushing) {
  pushing.pause();
  await frames(10);
  const gap = endGap(list.scroller, pushing.pushed() - 1);
  pushing.resume();
  return gap;
}

async function frames(count) {
  for (let i = 0; i < count; i++) {
    await nextFrame();
  }
}

/** The id of the item an element shows, from its `[id]` marker. */
function idOf(element) {
  const match = /\[(\d+)\]/u.exec(element.textContent);
  return match?.[1] === undefined ? undefined : Number(match[1]);
}

/**
 * The rendered item element across a vertical position, by geometry: hit testing misses elements
 * that some lists make transparent to the pointer while scrolling (react-virtualized).
 */
function rowAt(scroller, y) {
  for (const row of scroller.querySelectorAll(rowSelector)) {
    const rect = row.getBoundingClientRect();
    if (rect.top <= y && rect.bottom > y && rect.height > 0) {
      return row;
    }
  }
  return undefined;
}

/** The item at the top of the viewport, and the offset of its top from the viewport top. */
function topItem(scroller) {
  const rect = scroller.getBoundingClientRect();
  const row = rowAt(scroller, rect.top + 2);
  const id = row === undefined ? undefined : idOf(row);
  return row === undefined || id === undefined ? undefined : { id, offset: row.getBoundingClientRect().top - rect.top };
}

/** The offset from the viewport top of the element showing an item, if rendered. */
function offsetOf(scroller, id) {
  const marker = `[${id}]`;
  const top = scroller.getBoundingClientRect().top;
  for (const row of scroller.querySelectorAll(rowSelector)) {
    if (row.textContent.includes(marker)) {
      return row.getBoundingClientRect().top - top;
    }
  }
  return undefined;
}

/**
 * How far the bottom of the item is from the bottom of the viewport, in pixels: 0 when the list
 * shows it at the end, infinite when it is not rendered.
 */
function endGap(scroller, id) {
  const marker = `[${id}]`;
  const row = [...scroller.querySelectorAll(rowSelector)].find((element) => element.textContent.includes(marker));
  // The bottom of the content box: a horizontal scrollbar is not part of the view.
  const bottom = scroller.getBoundingClientRect().top + scroller.clientHeight;
  return row === undefined ? Number.POSITIVE_INFINITY : Math.abs(row.getBoundingClientRect().bottom - bottom);
}

/** Whether the viewport center shows no item: the list did not keep up. */
function isBlank(scroller) {
  const rect = scroller.getBoundingClientRect();
  return rowAt(scroller, rect.top + rect.height / 2) === undefined;
}

/** A scroll by the user: the wheel event first, as browsers send it, then the scroll. */
function userScroll(scroller, deltaY) {
  scroller.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY }));
  scroller.scrollTop += deltaY;
}

let prepared = [];
/** Keeps the mounted list alive until the runner has measured the memory. */
let mounted;

const scenarios = {
  /**
   * Mounts the prepared items, until the first frame is rendered: the median of 5 mounts, the
   * last one kept for the memory measure.
   */
  async mount({ impl }) {
    const durations = [];
    for (let i = 0; i < 5; i++) {
      host().replaceChildren();
      mounted = undefined;
      await nextFrame();
      const start = performance.now();
      mounted = await adapter(impl, prepared, false);
      await mounted.settled();
      await nextFrame();
      durations.push(performance.now() - start);
    }
    return { domNodes: domNodes(), mountMs: percentile(durations, 0.5) };
  },

  /**
   * Streams while following the end, then scrolls up: the item at the top must stay in place while
   * items keep coming. Then scrolls back to the end: the list must follow it again.
   */
  async pin({ duration, impl, rate }) {
    const list = await adapter(impl, [], true);
    mounted = list;
    await list.settled();
    const recorder = frameRecorder();
    const pushing = stream(list, rate);
    // Enough items to scroll up.
    for (let frame = 0; frame < 300; frame++) {
      if (list.scroller.scrollHeight >= list.scroller.clientHeight * 3) {
        break;
      }
      await nextFrame();
    }
    await frames(30);
    const followedFirst = (await followsEnd(list, pushing)) <= 2 ? 1 : 0;

    userScroll(list.scroller, -300);
    await nextFrame();
    userScroll(list.scroller, -300);
    await frames(2);
    const anchor = topItem(list.scroller);
    let driftMax = 0;
    let lostFrames = 0;
    const end = performance.now() + duration;
    while (performance.now() < end) {
      await nextFrame();
      const offset = anchor === undefined ? undefined : offsetOf(list.scroller, anchor.id);
      if (anchor === undefined || offset === undefined) {
        lostFrames++;
      } else {
        driftMax = Math.max(driftMax, Math.abs(offset - anchor.offset));
      }
    }

    // Back to the end, as a user dragging the scrollbar down.
    userScroll(list.scroller, list.scroller.scrollHeight);
    await frames(30);
    const followsAgain = (await followsEnd(list, pushing)) <= 2 ? 1 : 0;
    pushing.stop();
    await list.settled();
    return {
      ...frameMetrics(recorder.stop()),
      anchorDriftMax: driftMax,
      anchorLostFrames: lostFrames,
      followedFirst,
      followsAgain,
      pushed: pushing.pushed(),
    };
  },

  /**
   * Resizes the list every other frame. Through items scrolled to the middle, the item at the top
   * must stay at the top; while streaming, the last item must stay at the bottom.
   */
  async resize({ axis, count, frames: total, impl, rate }) {
    const element = host();
    const size = axis === 'width' ? element.clientWidth : element.clientHeight;
    const list = await adapter(impl, rate > 0 ? [] : prepared.slice(0, count), rate > 0);
    mounted = list;
    await list.settled();
    const pushing = rate > 0 ? stream(list, rate) : undefined;
    if (pushing === undefined) {
      list.scroller.scrollTop = list.scroller.scrollHeight / 2;
    }
    await frames(30);
    const anchor = pushing === undefined ? topItem(list.scroller) : undefined;

    const recorder = frameRecorder();
    let blank = 0;
    let movedFrames = 0;
    for (let frame = 0; frame < total; frame++) {
      if (frame % 2 === 0) {
        element.style[axis] = `${frame % 4 === 0 ? size / 2 : size}px`;
      }
      await nextFrame();
      if (isBlank(list.scroller)) {
        blank++;
      }
      if (anchor !== undefined && topItem(list.scroller)?.id !== anchor.id) {
        movedFrames++;
      }
    }
    element.style[axis] = '';
    await frames(30);
    const intervals = recorder.stop();
    const metrics = { ...frameMetrics(intervals), blankFrames: blank };
    if (anchor !== undefined) {
      const after = topItem(list.scroller);
      metrics['anchorMovedFrames'] = movedFrames;
      // How many items away the top item ends, once back to the first size.
      metrics['anchorShiftItems'] = after === undefined ? Number.POSITIVE_INFINITY : Math.abs(after.id - anchor.id);
    }
    if (pushing !== undefined) {
      metrics['followsEnd'] = (await followsEnd(list, pushing)) <= 2 ? 1 : 0;
      pushing.stop();
    }
    await list.settled();
    return metrics;
  },

  /** Appends items at a rate, in many small tasks like SSE messages, following the end. */
  async stream({ duration, impl, rate }) {
    const list = await adapter(impl, [], true);
    mounted = list;
    await list.settled();
    await nextFrame();

    let maxNodes = 0;
    const start = performance.now();
    const pushing = stream(list, rate);
    const recorder = frameRecorder();
    while (performance.now() - start < duration) {
      await nextFrame();
      maxNodes = Math.max(maxNodes, domNodes());
    }
    const intervals = recorder.stop();
    const gap = await followsEnd(list, pushing);
    pushing.stop();
    await list.settled();

    const pushed = pushing.pushed();
    return {
      ...frameMetrics(intervals),
      domNodesMax: maxNodes,
      endGapPx: gap,
      followsEnd: gap <= 2 ? 1 : 0,
      pushed,
      pushUsPerItem: (pushing.pushTime() * 1000) / pushed,
    };
  },

  /**
   * Streams logs into `cc-logs` until it holds `limit` of them, then as many again, so that the front-trim of the
   * limit runs too: the memory kept for `limit` logs, through the conversions of a smart component (see `memory.js`).
   * Batches of 1,000 logs, as the buffer of `LogsStream` flushes them.
   */
  async memory({ limit, source }) {
    const { addTranslations, setLanguage } = await import('../../src/lib/i18n/i18n.js');
    const en = await import('../../src/translations/translations.en.js');
    addTranslations(en.lang, en.translations);
    setLanguage(en.lang);
    await import('../../src/components/cc-logs/cc-logs.js');
    const element = /** @type {import('../../src/components/cc-logs/cc-logs.js').CcLogs} */ (
      document.createElement('cc-logs-beta')
    );
    element.style.height = '100%';
    element.follow = true;
    element.limit = limit;
    host().append(element);
    mounted = element;
    await element.updateComplete;
    const batch = 1000;
    for (let from = 0; from < limit * 2; from += batch) {
      element.appendLogs(makeLogs(source, from, Math.min(batch, limit * 2 - from)));
      await element.updateComplete;
      await nextFrame();
    }
    await frames(5);
    return { domNodes: domNodes(), logs: element.shadowRoot?.querySelectorAll('.log').length ?? 0 };
  },

  /** Scrolls the prepared items by a step per frame, like a fast wheel. */
  async scroll({ frames: total, impl, step }) {
    const list = await adapter(impl, prepared, false);
    mounted = list;
    await list.settled();
    await nextFrame();
    const intervals = [];
    let blank = 0;
    let last = await nextFrame();
    for (let frame = 0; frame < total; frame++) {
      list.scroller.scrollTop += step;
      const now = await nextFrame();
      intervals.push(now - last);
      last = now;
      if (isBlank(list.scroller)) {
        blank++;
      }
    }
    return { ...frameMetrics(intervals), blankFrames: blank, domNodes: domNodes() };
  },
};

/**
 * Errors thrown to the window during a scenario, such as `ResizeObserver loop completed with
 * undelivered notifications`: a list whose observers resize what they observe in the same frame.
 */
let windowErrors = 0;
addEventListener('error', () => {
  windowErrors++;
});

function runScenario(run) {
  switch (run.scenario) {
    case 'memory':
      return scenarios.memory(run.params);
    case 'mount':
      return scenarios.mount(run.params);
    case 'pin':
      return scenarios.pin(run.params);
    case 'resize':
      return scenarios.resize(run.params);
    case 'stream':
      return scenarios.stream(run.params);
    default:
      return scenarios.scroll(run.params);
  }
}

const api = {
  /** The `gc` scenario (see `gc.js`): starts streaming, then the runner measures while `gcMeasure()` runs. */
  gcStart: async (params) => {
    await gc.start(host(), params);
  },
  gcMeasure: async (duration) => {
    const before = gc.counts();
    const recorder = frameRecorder();
    await new Promise((resolve) => setTimeout(resolve, duration));
    const intervals = recorder.stop();
    return {
      ...frameMetrics(intervals),
      frames50: intervals.filter((interval) => interval > 50).length,
      frames100: intervals.filter((interval) => interval > 100).length,
      appendedPerS: ((gc.counts().appended - before.appended) * 1000) / duration,
      rendersPerS: ((gc.counts().renders - before.renders) * 1000) / duration,
      logsPerS: ((gc.counts().sent - before.sent) * 1000) / duration,
    };
  },
  /** Records the frames until the history is loaded: every log appended, or a timeout. */
  gcMeasureHistory: async (count, timeout) => {
    const recorder = frameRecorder();
    const start = performance.now();
    while (gc.counts().appended < count && performance.now() - start < timeout) {
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    const loadMs = performance.now() - start;
    const intervals = recorder.stop();
    return {
      ...frameMetrics(intervals),
      appendedPerS: (gc.counts().appended * 1000) / loadMs,
      rendersPerS: (gc.counts().renders * 1000) / loadMs,
      frames50: intervals.filter((interval) => interval > 50).length,
      frames100: intervals.filter((interval) => interval > 100).length,
      loadMs,
      loaded: gc.counts().appended,
      logsPerS: (gc.counts().sent * 1000) / loadMs,
    };
  },
  /** Types in the message filter of the full `cc-logs`, in each mode (see `gc.typeFilter()`). */
  gcMeasureFilter: async () => {
    const metrics = {};
    for (const [mode, text] of [
      ['loose', 'amet elit'],
      ['strict', 'amet elit'],
      ['regex', 'am.t\\s+el'],
    ]) {
      const { clear, max, mean } = await gc.typeFilter(mode, text);
      metrics[`${mode}Max`] = max;
      metrics[`${mode}Mean`] = mean;
      metrics[`${mode}Clear`] = clear;
    }
    return metrics;
  },
  gcStop: () => {
    gc.stop();
  },
  prepare: (count) => {
    prepared = makeItems(count);
  },
  run: async (run) => {
    windowErrors = 0;
    const metrics = await runScenario(run);
    return { ...metrics, windowErrors };
  },
};

// A style to try, from `--css` of the runner.
const css = new URLSearchParams(location.search).get('css');
if (css != null) {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
}

globalThis.bench = api;
// Keep a reference for the debugger.
Object.defineProperty(globalThis, 'benchMounted', { get: () => mounted });
