/**
 * The implementations compared by the benchmarks, behind the same interface (see `adapter.js`): `cc-virtualizer` with
 * plain rows, `cc-logs` with the logs of `cc-logs-app-runtime`, every item in the DOM (`naive`), and nothing at all
 * (`baseline`, the cost of the benchmark and of the browser).
 *
 * @import { Log } from '../../src/components/cc-logs/cc-logs.types.js'
 * @import { CcVirtualizer } from '../../src/components/cc-virtualizer/cc-virtualizer.js'
 * @import { AdapterFactory, Item } from './bench.types.js'
 */
import { nextFrame, ROW_CLASS } from './adapter.js';

/** @type {AdapterFactory} */
const ccVirtualizer = async (host, items, follow) => {
  await import('../../src/components/cc-virtualizer/cc-virtualizer.js');
  const list = /** @type {CcVirtualizer<Item>} */ (document.createElement('cc-virtualizer'));
  list.style.height = '100%';
  list.renderItem = (item, _index, recycled) => {
    const element = recycled ?? document.createElement('div');
    element.className = ROW_CLASS;
    element.textContent = item.text;
    return element;
  };
  if (follow) {
    list.pin = 'end';
  }
  list.items = items;
  host.append(list);
  return {
    push: (added) => {
      list.pushAll(added);
    },
    scroller: list,
    settled: () => list.updateComplete,
  };
};

const INSTANCES = 3;
const METADATA_RENDERERS = {
  instanceId: () => ({ hidden: true }),
  instance: { strong: true, size: 18 },
};

/**
 * A benchmark item as a log: its text as the message (it holds the `[id]` marker the scenarios look for), a date, and
 * the instance metadata of `cc-logs-app-runtime`.
 *
 * @param {Item} item
 * @return {Log}
 */
function toLog(item) {
  const instance = item.id % INSTANCES;
  return {
    id: String(item.id),
    date: new Date(1_700_000_000_000 + item.id * 37),
    message: item.text,
    metadata: [
      { name: 'instance', value: `Instance #${instance + 1}` },
      { name: 'instanceId', value: `a1b2c3d4-000${instance + 1}` },
    ],
  };
}

/**
 * `cc-logs`, configured as `cc-logs-app-runtime` does. `?ccLogsWrap=1` in the page URL (`--query=ccLogsWrap=1`) turns
 * `wrap-lines` on.
 *
 * @type {AdapterFactory}
 */
const ccLogs = async (host, items, follow) => {
  const { addTranslations, setLanguage } = await import('../../src/lib/i18n/i18n.js');
  const en = await import('../../src/translations/translations.en.js');
  addTranslations(en.lang, en.translations);
  setLanguage(en.lang);
  await import('../../src/components/cc-logs/cc-logs.js');
  const element = /** @type {import('../../src/components/cc-logs/cc-logs.js').CcLogs} */ (
    document.createElement('cc-logs-beta')
  );
  element.style.height = '100%';
  element.metadataRenderers = METADATA_RENDERERS;
  element.wrapLines = new URLSearchParams(location.search).get('ccLogsWrap') === '1';
  element.follow = follow;
  element.logs = items.map(toLog);
  host.append(element);
  await element.updateComplete;
  const list = /** @type {CcVirtualizer<Log>} */ (element.shadowRoot.querySelector('cc-virtualizer'));
  return {
    push: (added) => {
      element.appendLogs(added.map(toLog));
    },
    rowSelector: '.log',
    scroller: list,
    settled: async () => {
      await element.updateComplete;
      await list.updateComplete;
      await nextFrame();
    },
  };
};

/**
 * Every item in the DOM.
 *
 * @type {AdapterFactory}
 */
const naive = (host, items, follow) => {
  const scroller = document.createElement('div');
  scroller.style.cssText = 'height: 100%; overflow: auto;';
  /** @param {Array<Item>} added */
  const append = (added) => {
    const fragment = document.createDocumentFragment();
    for (const item of added) {
      const element = document.createElement('div');
      element.className = ROW_CLASS;
      element.textContent = item.text;
      fragment.append(element);
    }
    scroller.append(fragment);
  };
  append(items);
  host.append(scroller);
  return {
    push: (added) => {
      append(added);
      if (follow) {
        scroller.scrollTop = scroller.scrollHeight;
      }
    },
    scroller,
    settled: async () => {
      await nextFrame();
    },
  };
};

/**
 * Renders nothing: the cost of the scenario itself (making items, timers, frame recording) and of the browser, to
 * subtract from the others.
 *
 * @type {AdapterFactory}
 */
const baseline = (host) => {
  const scroller = document.createElement('div');
  scroller.style.cssText = 'height: 100%; overflow: auto;';
  host.append(scroller);
  return {
    push: () => undefined,
    scroller,
    settled: async () => {
      await nextFrame();
    },
  };
};

/** @type {Record<string, () => Promise<AdapterFactory>>} */
export const ADAPTERS = {
  baseline: async () => baseline,
  'cc-logs': async () => ccLogs,
  'cc-virtualizer': async () => ccVirtualizer,
  naive: async () => naive,
};
