/**
 * The list inside a Lit component, bound the Lit way: reactive properties passed down with
 * property bindings, immutable arrays, events. Lit sets object and function properties on every
 * render of the parent, so the list must ignore values that did not change.
 */
import { expect } from '@open-wc/testing';
import { html, LitElement, render } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';
import './cc-virtualizer.js';
import { bottomGap, ignoreResizeObserverLoopErrors, settle, topItem } from './test-helpers.js';

/**
 * @import { CcVirtualizer } from './cc-virtualizer.js'
 * @import { CcVirtualizerPinChangeEvent } from './cc-virtualizer.events.js'
 * @typedef {{ id: number, text: string }} Row
 */

/**
 * @param {number} count
 * @param {number} [from]
 * @return {Row[]}
 */
function rows(count, from = 0) {
  return Array.from({ length: count }, (_, i) => ({ id: from + i, text: `row ${from + i}` }));
}

// eslint-disable-next-line wc/file-name-matches-element -- a test-only element
class TestLogView extends LitElement {
  static properties = {
    following: { state: true },
    max: { type: Number },
    rows: { attribute: false },
  };

  constructor() {
    super();

    /** @type {boolean} */
    this.following = true;

    /** @type {number} */
    this.max = 1000;

    /** @type {Row[]} */
    this.rows = [];

    this.renders = 0;

    /** @type {import('lit/directives/ref.js').Ref<CcVirtualizer>} */
    this.listRef = createRef();

    /**
     * Defined once: an arrow function in the template would be a new function on every render.
     *
     * @param {Row} row
     * @param {number} _index
     * @param {HTMLElement} [element]
     */
    this.renderRow = (row, _index, element = document.createElement('div')) => {
      this.renders++;
      element.dataset.id = String(row.id);
      render(html`<b>#${row.id}</b> <span>${row.text}</span>`, element);
      return element;
    };

    /** @param {Row} row */
    this.keyOf = (row) => row.id;
  }

  get list() {
    const list = this.listRef.value;
    if (list === undefined) {
      throw new TypeError('Not rendered');
    }
    return list;
  }

  /** @param {CcVirtualizerPinChangeEvent} event */
  _onPinChange(event) {
    this.following = event.detail;
  }

  render() {
    return html`
      <p>${this.following ? 'following' : 'paused'}</p>
      <cc-virtualizer
        ${ref(this.listRef)}
        style="height: 200px; width: 300px"
        .pin=${'end'}
        .maxItems=${this.max}
        .items=${this.rows}
        .key=${this.keyOf}
        .renderItem=${this.renderRow}
        @cc-virtualizer-pin-change=${this._onPinChange}
      ></cc-virtualizer>
    `;
  }
}
window.customElements.define('test-log-view', TestLogView);

/**
 * @param {Row[]} initial
 * @return {Promise<TestLogView>}
 */
async function createView(initial) {
  const view = new TestLogView();
  view.rows = initial;
  document.body.append(view);
  await view.updateComplete;
  await settle(view.list);
  view.renders = 0;
  return view;
}

/** @param {TestLogView} view */
async function update(view) {
  await view.updateComplete;
  await settle(view.list);
  await view.updateComplete;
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

describe('in a Lit component', () => {
  it('takes the items from a property binding, appended immutably', async () => {
    const view = await createView(rows(30));
    view.rows = [...view.rows, ...rows(2, 30)];
    await update(view);
    expect(view.list.length).to.equal(32);
    expect(view.renders).to.equal(2);
    expect(bottomGap(view.list, 31)).to.be.closeTo(0, 0.5);
  });

  it('renders no row again when the parent renders for another reason', async () => {
    const view = await createView(rows(30));
    view.following = !view.following;
    await update(view);
    view.requestUpdate();
    await update(view);
    expect(view.renders).to.equal(0);
  });

  it('reflects the pin state through the event, and keeps it released on parent renders', async () => {
    const view = await createView(rows(100));
    view.list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    view.list.scrollTop -= 100;
    await update(view);
    expect(view.following).to.equal(false);
    expect(view.shadowRoot?.querySelector('p')?.textContent).to.equal('paused');
    // The parent rendered (following changed) and bound pin="end" again: still released.
    const before = topItem(view.list);
    view.rows = [...view.rows, ...rows(5, 100)];
    await update(view);
    expect(view.list.pinned).to.equal(false);
    expect(topItem(view.list)).to.deep.equal(before);
  });

  it('applies a bound maxItems', async () => {
    const view = await createView(rows(30));
    view.max = 20;
    await update(view);
    expect(view.list.length).to.equal(20);
    expect(view.list.at(0)?.id).to.equal(10);
  });

  it('updates in place the rows of a refetched array with the same keys', async () => {
    const view = await createView(rows(30));
    const elements = [...view.list.children];
    view.rows = view.rows.map((row) => ({ ...row, text: `${row.text} (updated)` }));
    await update(view);
    expect([...view.list.children]).to.have.ordered.members(elements);
    expect(view.list.lastElementChild?.textContent).to.contain('(updated)');
  });
});
