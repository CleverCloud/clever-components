/**
 * DOM updates when the items change: only the rows whose item changed are rendered again, the
 * others keep their element, untouched.
 */
import { expect } from '@open-wc/testing';
import { CcVirtualizer } from './cc-virtualizer.js';
import { ignoreResizeObserverLoopErrors, renderedIds, settle, topItem, topOf } from './test-helpers.js';

/**
 * @typedef {{ id: number, text: string }} Row
 * @typedef {object} Calls
 * @property {number[]} created Rows rendered into a new element or another row's element.
 * @property {number[]} updated Rows rendered into the element that showed them.
 */

/**
 * @param {number} count
 * @param {number} [from]
 * @return {Row[]}
 */
function rows(count, from = 0) {
  return Array.from({ length: count }, (_, i) => ({
    id: from + i,
    text: `row ${from + i} ${'text '.repeat((from + i) % 7)}`,
  }));
}

/**
 * @param {(list: CcVirtualizer) => void} [setup]
 * @return {Promise<{ calls: Calls, list: CcVirtualizer, mutations: () => MutationRecord[] }>}
 */
async function createList(setup = () => {}) {
  const list = new CcVirtualizer();
  list.style.cssText = 'height: 300px; width: 300px; font: 14px/20px sans-serif;';
  /** @type {Calls} */
  const calls = { created: [], updated: [] };
  list.renderItem = (row, _index, recycled) => {
    if (recycled?.dataset.id === String(row.id)) {
      calls.updated.push(row.id);
    } else {
      calls.created.push(row.id);
    }
    const element = recycled ?? document.createElement('div');
    element.dataset.id = String(row.id);
    element.replaceChildren(
      Object.assign(document.createElement('b'), { textContent: `#${row.id}` }),
      Object.assign(document.createElement('span'), { textContent: row.text }),
    );
    return element;
  };
  setup(list);
  document.body.append(list);
  await settle(list);
  calls.created.length = 0;
  calls.updated.length = 0;
  // Mutations of the list's children and of their content, since the last call.
  /** @type {MutationRecord[]} */
  const records = [];
  const observer = new MutationObserver((delivered) => {
    records.push(...delivered);
  });
  observer.observe(list, { characterData: true, childList: true, subtree: true });
  return {
    calls,
    list,
    mutations: () => records.splice(0).concat(observer.takeRecords()),
  };
}

/**
 * Mutations inside the rows (their content), not of the list's children.
 *
 * @param {MutationRecord[]} records
 * @param {HTMLElement} list
 */
function rowMutations(records, list) {
  return records.filter((record) => record.target !== list);
}

/**
 * Children added to and removed from the list.
 *
 * @param {MutationRecord[]} records
 * @param {HTMLElement} list
 */
function childChanges(records, list) {
  let added = 0;
  let removed = 0;
  for (const record of records) {
    if (record.target === list) {
      added += record.addedNodes.length;
      removed += record.removedNodes.length;
    }
  }
  return { added, removed };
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
  for (const list of document.querySelectorAll('cc-virtualizer')) {
    list.remove();
  }
});

describe('appending', () => {
  it('renders only the new row', async () => {
    const { calls, list, mutations } = await createList((l) => {
      l.pin = 'end';
      l.items = rows(100);
    });
    const before = new Set(list.children);
    list.push(...rows(1, 100));
    await settle(list);
    expect(calls).to.deep.equal({ created: [100], updated: [] });
    expect(rowMutations(mutations(), list)).to.deep.equal([]);
    // The rows still in view are the same elements.
    const kept = [...list.children].filter((element) => element.getAttribute('data-id') !== '100');
    expect(kept.every((element) => before.has(element))).to.equal(true);
  });

  it('renders nothing when the new rows are out of view', async () => {
    const { calls, list, mutations } = await createList((l) => {
      l.items = rows(100);
    });
    list.pushAll(rows(1000, 100));
    await settle(list);
    expect(calls).to.deep.equal({ created: [], updated: [] });
    expect(mutations()).to.deep.equal([]);
  });
});

describe('inserting and removing', () => {
  it('renders only the row inserted in the middle of the view', async () => {
    const { calls, list, mutations } = await createList((l) => {
      l.items = rows(100);
    });
    const ids = renderedIds(list);
    list.splice(3, 0, { id: 1000, text: 'inserted' });
    await settle(list);
    expect(calls).to.deep.equal({ created: [1000], updated: [] });
    expect(renderedIds(list).slice(0, 6)).to.deep.equal([...ids.slice(0, 3), 1000, ...ids.slice(3, 5)]);
    const records = mutations();
    expect(rowMutations(records, list)).to.deep.equal([]);
    expect(childChanges(records, list).added).to.be.at.most(1);
  });

  it('removes a row from the middle of the view without rendering the others', async () => {
    const { calls, list } = await createList((l) => {
      l.items = rows(100);
    });
    const ids = renderedIds(list);
    list.splice(3, 1);
    await settle(list);
    // Only rows coming into view at the bottom are rendered.
    expect(calls.updated).to.deep.equal([]);
    expect(calls.created.every((id) => !ids.includes(id))).to.equal(true);
    expect(renderedIds(list).slice(0, 5)).to.deep.equal([...ids.slice(0, 3), ...ids.slice(4, 6)]);
  });

  it('keeps the view when rows are inserted or removed above it', async () => {
    const { calls, list } = await createList((l) => {
      l.items = rows(1000);
    });
    list.scrollToIndex(500);
    await settle(list);
    calls.created.length = 0;
    const before = topItem(list);
    list.splice(100, 0, ...rows(50, 5000));
    await settle(list);
    list.splice(10, 30);
    await settle(list);
    list.unshift(...rows(5, 9000));
    await settle(list);
    expect(topItem(list)).to.deep.equal(before);
    expect(calls).to.deep.equal({ created: [], updated: [] });
  });
});

describe('replacing the items array', () => {
  it('renders only the row replaced by a new object (immutable update)', async () => {
    const { calls, list, mutations } = await createList((l) => {
      l.items = rows(100);
    });
    const ids = renderedIds(list);
    list.items = list.items.with(2, { id: 2, text: 'changed' });
    await settle(list);
    // Without key, the item is the key: a new object is a new row.
    expect(calls).to.deep.equal({ created: [2], updated: [] });
    expect(renderedIds(list)).to.deep.equal(ids);
    // One row replaced, the others untouched.
    const records = mutations();
    expect(rowMutations(records, list)).to.deep.equal([]);
    expect(childChanges(records, list)).to.deep.equal({ added: 1, removed: 1 });
  });

  it('updates in place the row of a new object with the same key', async () => {
    const { calls, list, mutations } = await createList((l) => {
      l.key = (row) => row.id;
      l.items = rows(100);
    });
    const element = list.children[2];
    list.items = list.items.with(2, { id: 2, text: 'changed' });
    await settle(list);
    expect(calls).to.deep.equal({ created: [], updated: [2] });
    expect(list.children[2]).to.equal(element);
    expect(childChanges(mutations(), list)).to.deep.equal({ added: 0, removed: 0 });
  });

  it('keeps the rows, their heights and the view when every object is new but keyed the same', async () => {
    const { calls, list, mutations } = await createList((l) => {
      l.key = (row) => row.id;
      l.items = rows(1000);
    });
    list.scrollToIndex(400);
    await settle(list);
    mutations();
    calls.updated.length = 0;
    calls.created.length = 0;
    const before = topItem(list);
    const elements = [...list.children];
    // Fetched again: equal content, new objects.
    list.items = list.items.map((row) => ({ ...row }));
    await settle(list);
    expect(calls.created).to.deep.equal([]);
    expect(calls.updated.length).to.equal(elements.length);
    expect([...list.children]).to.have.ordered.members(elements);
    expect(childChanges(mutations(), list)).to.deep.equal({ added: 0, removed: 0 });
    expect(topItem(list)).to.deep.equal(before);
  });

  it('moves the element of a moved row, without rendering it', async () => {
    const { calls, list } = await createList((l) => {
      l.key = (row) => row.id;
      l.items = rows(100);
    });
    const moved = list.children[1];
    const items = list.items.filter((row) => row.id !== 1);
    items.splice(4, 0, ...list.items.filter((row) => row.id === 1));
    list.items = items;
    await settle(list);
    expect(calls).to.deep.equal({ created: [], updated: [] });
    expect(list.children[4]).to.equal(moved);
    expect(renderedIds(list).slice(0, 6)).to.deep.equal([0, 2, 3, 4, 1, 5]);
  });

  it('keeps the view and the measured heights through an insertion above it', async () => {
    const { list } = await createList((l) => {
      l.items = rows(1000);
    });
    list.scrollToIndex(600);
    await settle(list);
    const before = topItem(list);
    const items = [...list.items];
    items.splice(300, 0, ...rows(20, 5000));
    list.items = items;
    await settle(list);
    expect(topItem(list)).to.deep.equal(before);
    // Rows measured before the change are not estimated again: scrolling back up is exact.
    list.scrollToIndex(590);
    await settle(list);
    expect(topOf(list, list.items[590]?.id ?? -1)).to.be.closeTo(0, 0.5);
  });

  it('follows the item at the top of the view when it moves', async () => {
    const { list } = await createList((l) => {
      l.key = (row) => row.id;
      l.items = rows(1000);
    });
    list.scrollToIndex(500);
    await settle(list);
    const before = topItem(list);
    // Sorted the other way.
    list.items = list.items.toReversed();
    await settle(list);
    expect(topItem(list)).to.deep.equal(before);
  });

  it('renders the rows again on refresh, in place', async () => {
    const { calls, list } = await createList((l) => {
      l.items = rows(100);
    });
    const row = list.at(1);
    if (row !== undefined) {
      row.text = 'mutated in place';
    }
    list.refresh(1);
    await settle(list);
    expect(calls).to.deep.equal({ created: [], updated: [1] });
    expect(list.children[1]?.textContent).to.contain('mutated in place');
  });
});
