import { expect, fixture, nextFrame } from '@open-wc/testing';
import { html } from 'lit';
import './cc-logs.js';

/** @param {number} length @param {number} offset */
function generateLogs(length, offset = 0) {
  return Array.from({ length }, (_, i) => {
    const id = offset + i;
    return {
      id: `log-${id}`,
      date: new Date(1600000000000 + id * 1000),
      message: `Message ${id} lorem ipsum dolor sit amet`,
      metadata: [{ name: 'instance', value: `instance-${id % 4}` }],
    };
  });
}

// How many different log heights `generateWrappingLogs()` produces. It must not divide the batch sizes the tests
// append, otherwise a front-trim would move a log of the very same height under each index and hide any drift.
const REPEAT_COUNT = 7;

/** @param {import('./cc-logs.types.js').Log} log @return {number} How many times the log's message repeats. */
function repeatOf(log) {
  return Number(log.id.split('-')[1]) % REPEAT_COUNT;
}

/**
 * Logs whose height, once wrapped, only depends on `id % REPEAT_COUNT`.
 *
 * @param {number} length @param {number} offset
 */
function generateWrappingLogs(length, offset = 0) {
  return generateLogs(length, offset).map((log) => ({
    ...log,
    message: `${log.message} ${'lorem ipsum dolor sit amet consectetur '.repeat(repeatOf(log) + 1)}`,
  }));
}

/** @param {number} ms */
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {import('./cc-logs.js').CcLogs} el
 * @return {{ id: string, offset: number }} The log at the top of the viewport and its offset from the viewport top.
 */
function topRow(el) {
  const c = el.shadowRoot.querySelector('.logs_container');
  const top = c.getBoundingClientRect().top;
  const row = [...el.shadowRoot.querySelectorAll('.log')].find((r) => r.getBoundingClientRect().bottom > top + 1);
  const log = el._logsCtrl.getList()[Number(/** @type {HTMLElement} */ (row).dataset.index)];
  return { id: log.id, offset: Math.round(row.getBoundingClientRect().top - top) };
}

/** @param {import('./cc-logs.js').CcLogs} el */
function snap(el) {
  const c = el.shadowRoot.querySelector('.logs_container');
  return {
    follow: el.follow,
    scrollTop: Math.round(c.scrollTop),
    distToBottom: Math.round(c.scrollHeight - c.clientHeight - c.scrollTop),
  };
}

describe('cc-logs native follow', function () {
  // The "ResizeObserver loop completed with undelivered notifications" warning is benign and already filtered by the
  // project's web-test-runner config; swallow it here so it doesn't fail these strict, churn-heavy tests.
  before(function () {
    const original = window.onerror;
    window.onerror = function (message, ...rest) {
      if (typeof message === 'string' && message.includes('ResizeObserver loop')) {
        return true;
      }
      return original ? original.call(this, message, ...rest) : false;
    };
  });

  it('follows the initial big append', async function () {
    const el = await fixture(html`<cc-logs-beta follow style="display:block; height:300px;"></cc-logs-beta>`);
    await el.updateComplete;
    el.appendLogs(generateLogs(2000));
    for (let i = 0; i < 8; i++) {
      await nextFrame();
    }
    const s = snap(el);
    expect(s.follow, 'follow stays on').to.equal(true);
    expect(s.scrollTop, 'pinned to bottom').to.be.greaterThan(0);
    expect(s.distToBottom, 'at bottom').to.be.lessThan(8);
  });

  it('keeps following through a throttled stream then silence', async function () {
    const el = await fixture(html`<cc-logs-beta follow style="display:block; height:300px;"></cc-logs-beta>`);
    await el.updateComplete;
    const transitions = [];
    el.addEventListener('cc-logs-follow-change', (e) => transitions.push(e.detail));
    for (let b = 0; b < 25; b++) {
      el.appendLogs(generateLogs(200, b * 200));
      await nextFrame();
    }
    await wait(300);
    await nextFrame();
    const s = snap(el);
    expect(s.follow, `follow stayed on (transitions=${transitions})`).to.equal(true);
    expect(s.distToBottom).to.be.lessThan(8);
  });

  it('unfollows on user scroll-up and re-follows at the bottom', async function () {
    const el = await fixture(html`<cc-logs-beta follow style="display:block; height:300px;"></cc-logs-beta>`);
    await el.updateComplete;
    el.appendLogs(generateLogs(2000));
    for (let i = 0; i < 8; i++) {
      await nextFrame();
    }
    const c = el.shadowRoot.querySelector('.logs_container');

    // User scrolls up.
    c.scrollTop = 100;
    c.dispatchEvent(new Event('scroll'));
    await nextFrame();
    expect(el.follow, 'unfollowed after scroll-up').to.equal(false);

    // New logs arrive: view must NOT jump to bottom.
    el.appendLogs(generateLogs(200, 2000));
    for (let i = 0; i < 4; i++) {
      await nextFrame();
    }
    expect(el.follow, 'stays unfollowed while reading history').to.equal(false);
    expect(c.scrollTop, 'view stayed up').to.be.lessThan(2000);

    // User scrolls back to the bottom.
    c.scrollTop = c.scrollHeight;
    c.dispatchEvent(new Event('scroll'));
    await nextFrame();
    expect(el.follow, 're-followed at bottom').to.equal(true);
  });

  it('does not follow again when a filter keeps no log, then keeps logs again', async function () {
    const el = await fixture(html`<cc-logs-beta follow style="display:block; height:300px;"></cc-logs-beta>`);
    await el.updateComplete;
    el.appendLogs(generateLogs(2000));
    for (let i = 0; i < 8; i++) {
      await nextFrame();
    }
    const c = el.shadowRoot.querySelector('.logs_container');
    c.scrollTop = 100;
    c.dispatchEvent(new Event('scroll'));
    await nextFrame();
    expect(el.follow, 'unfollowed after scroll-up').to.equal(false);
    const transitions = [];
    el.addEventListener('cc-logs-follow-change', (e) => transitions.push(e.detail));

    el.messageFilter = 'matches no log';
    await el.updateComplete;
    for (let i = 0; i < 4; i++) {
      await nextFrame();
    }
    expect(el._logsCtrl.listLength, 'the filter keeps no log').to.equal(0);
    expect(el.follow, 'still unfollowed while the filter keeps no log').to.equal(false);

    el.messageFilter = '';
    await el.updateComplete;
    for (let i = 0; i < 4; i++) {
      await nextFrame();
    }
    expect(el.follow, 'still unfollowed once the filter keeps logs again').to.equal(false);
    expect(snap(el).distToBottom, 'the view did not jump to the bottom').to.be.greaterThan(8);
    expect(transitions, 'no follow-change event').to.deep.equal([]);
  });

  it('follows again after a clear', async function () {
    const el = await fixture(html`<cc-logs-beta follow style="display:block; height:300px;"></cc-logs-beta>`);
    await el.updateComplete;
    el.appendLogs(generateLogs(2000));
    for (let i = 0; i < 8; i++) {
      await nextFrame();
    }
    const c = el.shadowRoot.querySelector('.logs_container');
    c.scrollTop = 100;
    c.dispatchEvent(new Event('scroll'));
    await nextFrame();
    expect(el.follow, 'unfollowed after scroll-up').to.equal(false);

    el.clear();
    await el.updateComplete;
    expect(el.follow, 'follows the next logs').to.equal(true);
  });

  it('lets the user break out of follow with a wheel-up during fast streaming', async function () {
    const el = await fixture(html`<cc-logs-beta follow style="display:block; height:300px;"></cc-logs-beta>`);
    await el.updateComplete;
    const c = el.shadowRoot.querySelector('.logs_container');

    // Logs stream in on every frame (so the virtualizer keeps re-pinning to the bottom and its `scrollState` stays
    // busy). Mid-stream, the user flicks the wheel up to read history — this must break out of follow even though a
    // programmatic scroll is in flight, and the following appends must not re-pin the view under them.
    for (let b = 0; b < 12; b++) {
      el.appendLogs(generateLogs(200, b * 200));
      if (b === 6) {
        c.scrollTop = 100;
        c.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true }));
      }
      await nextFrame();
    }

    expect(el.follow, 'wheel-up unfollowed during streaming').to.equal(false);
    expect(c.scrollTop, 'view was not re-pinned to the bottom').to.be.lessThan(2000);
  });

  it('keeps following once the list is capped at the limit (front-trim)', async function () {
    const el = await fixture(
      html`<cc-logs-beta follow limit="500" style="display:block; height:300px;"></cc-logs-beta>`,
    );
    await el.updateComplete;
    // Stream well past the limit so front-trim kicks in repeatedly.
    for (let b = 0; b < 15; b++) {
      el.appendLogs(generateLogs(200, b * 200));
      await wait(20);
    }
    for (let i = 0; i < 6; i++) {
      await nextFrame();
    }
    const s = snap(el);
    expect(el._logsCtrl.listLength, 'capped at limit').to.equal(500);
    expect(s.follow, 'still following at limit').to.equal(true);
    expect(s.distToBottom, 'still pinned to bottom').to.be.lessThan(8);
  });

  // Regression test: while following, every append at the limit trims the front of the list, so a different log moves
  // under each index. The heights the component measured must follow their logs: with `wrap-lines` those heights all
  // differ, so a height left under the wrong log lays the rows the user scrolls up into at another log's height, and
  // the view slides as they are measured again.
  it('keeps the view still when scrolling up into the logs that went past while following at the limit', async function () {
    const el = await fixture(
      html`<cc-logs-beta
        follow
        wrap-lines
        limit="500"
        style="display:block; height:300px; width:400px;"
      ></cc-logs-beta>`,
    );
    await el.updateComplete;
    // Stream well past the limit so the front-trim has moved the whole buffer several times over.
    for (let b = 0; b < 15; b++) {
      el.appendLogs(generateWrappingLogs(200, b * 200));
      await wait(20);
    }
    for (let i = 0; i < 8; i++) {
      await nextFrame();
    }
    expect(el._logsCtrl.listLength, 'capped at limit').to.equal(500);
    expect(el.follow, 'still following').to.equal(true);

    // Scroll up step by step, as a user would, through the logs that went past while following.
    const c = el.shadowRoot.querySelector('.logs_container');
    for (let step = 0; step < 10; step++) {
      c.dispatchEvent(new WheelEvent('wheel', { deltaY: -300 }));
      c.scrollTop -= 300;
      await nextFrame();
    }
    for (let i = 0; i < 4; i++) {
      await nextFrame();
    }
    expect(el.follow, 'no longer following').to.equal(false);
    const before = topRow(el);
    for (let i = 0; i < 20; i++) {
      await nextFrame();
    }
    const after = topRow(el);
    expect(after.id, 'the same log is still at the top of the viewport').to.equal(before.id);
    expect(after.offset, 'the view did not move').to.equal(before.offset);
  });
});
