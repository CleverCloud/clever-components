import { html, render } from 'lit';
import { makeStory } from '../../stories/lib/make-story.js';
import './cc-virtualizer.js';

/**
 * @import { CcVirtualizer } from './cc-virtualizer.js'
 */

export default {
  tags: ['autodocs'],
  title: '🧬 Atoms/<cc-virtualizer>',
  component: 'cc-virtualizer',
};

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor'.split(' ');

/**
 * A line of 1 to about 4 wrapped lines, always the same for an id.
 *
 * @param {number} id
 * @return {{ id: number, text: string }}
 */
function makeItem(id) {
  const words = 4 + ((id * 7919) % 60);
  const parts = [`#${id}`];
  for (let i = 0; i < words; i++) {
    parts.push(WORDS[(id + i * 31) % WORDS.length]);
  }
  return { id, text: parts.join(' ') };
}

/**
 * @param {number} count
 * @param {number} [from]
 */
function makeItems(count, from = 0) {
  return Array.from({ length: count }, (_, i) => makeItem(from + i));
}

/**
 * @param {{ id: number, text: string }} item
 * @param {number} _index
 * @param {HTMLElement} [recycled]
 * @return {HTMLElement}
 */
function renderRow(item, _index, recycled) {
  const element = recycled ?? document.createElement('div');
  element.className = 'row';
  element.textContent = item.text;
  return element;
}

/**
 * @param {HTMLElement} container
 * @param {Partial<CcVirtualizer<{ id: number, text: string }>>} properties
 * @return {CcVirtualizer<{ id: number, text: string }>}
 */
function mountList(container, properties) {
  const list = /** @type {CcVirtualizer<{ id: number, text: string }>} */ (document.createElement('cc-virtualizer'));
  list.renderItem = renderRow;
  list.key = (item) => item.id;
  Object.assign(list, properties);
  container.append(list);
  return list;
}

const conf = {
  component: 'cc-virtualizer',
  // language=CSS
  css: `
    cc-virtualizer {
      border: 1px solid var(--cc-color-border-neutral, #aaa);
      height: 20em;
    }
    .row {
      border-bottom: 1px solid var(--cc-color-border-neutral-weak, #eee);
      padding: 0.25em 0.5em;
    }
  `,
};

export const defaultStory = makeStory(conf, {
  docs: `10,000 items of 1 to 4 lines. Only the items in view, and 200px above and below, are in the DOM.`,
  dom: (container) => {
    mountList(container, { items: makeItems(10_000) });
  },
});

export const empty = makeStory(conf, {
  dom: (container) => {
    mountList(container, { items: [] });
  },
});

export const dataLoadedWithPinToEnd = makeStory(conf, {
  docs: `With \`pin="end"\`, the list shows its end and follows it as items are appended, until the user scrolls up.`,
  dom: (container) => {
    mountList(container, { items: makeItems(1_000), pin: 'end' });
  },
});

export const dataLoadedWithOneMillionItems = makeStory(conf, {
  docs: `1,000,000 items. Past 250,000 pixels, the scroll range is scaled: small scrolls move the content by the same distance, the scrollbar moves proportionally.`,
  dom: (container) => {
    const list = mountList(container, { items: makeItems(1_000_000) });
    list.scrollToIndex(500_000, { block: 'start' });
  },
});

export const dataLoadedWithLitRows = makeStory(conf, {
  docs: `Rows rendered with Lit's \`render()\` into the element the list recycles: only the parts that change are updated.`,
  dom: (container) => {
    mountList(container, {
      items: makeItems(10_000),
      renderItem: (item, _index, recycled) => {
        const element = recycled ?? document.createElement('div');
        element.className = 'row';
        render(html`<strong>${item.id}</strong> ${item.text.split(' ').slice(1).join(' ')}`, element);
        return element;
      },
    });
  },
});

export const simulationWithStream = makeStory(conf, {
  docs: `20 items appended every 100ms, following the end. Scroll up to stop following, scroll back to the end to follow again.`,
  dom: (container) => {
    const list = mountList(container, { items: makeItems(100), pin: 'end', maxItems: 10_000 });
    let next = 100;
    const timer = setInterval(() => {
      if (!list.isConnected) {
        clearInterval(timer);
        return;
      }
      list.pushAll(makeItems(20, next));
      next += 20;
    }, 100);
  },
  tests: {
    accessibility: { enable: false },
    visual: { enable: false },
  },
});
