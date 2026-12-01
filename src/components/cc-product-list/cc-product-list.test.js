import { expect } from '@open-wc/testing';
import { elementUpdated, fixture } from '@open-wc/testing-helpers';
import { resetMouse, sendMouse } from '@web/test-runner-commands';
import { html } from 'lit';
import { createEventSpy } from '../../../test/helpers/event-helper.js';
import { CcInputEvent } from '../common.events.js';
import { CcProductListFilterChangeEvent } from './cc-product-list.events.js';
import './cc-product-list.js';

const PRODUCTS_BY_CATEGORIES = [
  {
    id: 'databases',
    categoryName: 'Databases',
    products: [generateProduct('PostgreSQL')],
  },
  {
    categoryName: 'Tools',
    products: [generateProduct('Configuration Provider')],
  },
];

function generateProduct(name) {
  return {
    name,
    description: '',
    iconUrl: 'https://example.com/icon.png',
    url: 'https://example.com',
  };
}

function getDisplayedCategories(element) {
  return Array.from(element.shadowRoot.querySelectorAll('.category-name')).map((category) =>
    category.textContent.trim(),
  );
}

function getCheckedCategories(element) {
  return Array.from(element.shadowRoot.querySelectorAll('input[type="radio"]'))
    .filter((radio) => radio.checked)
    .map((radio) => radio.value);
}

async function clickCategory(element, value) {
  const radios = Array.from(element.shadowRoot.querySelectorAll('input[type="radio"]:not([data-all-categories])'));
  radios.find((radio) => radio.value === value).click();
  await elementUpdated(element);
}

async function clickAllCategories(element) {
  element.shadowRoot.querySelector('input[type="radio"][data-all-categories]').click();
  await elementUpdated(element);
}

/**
 * Clicks with a real pointer, so that the browser also focuses the radio and scrolls it into view.
 *
 * @param {HTMLElement} element
 * @param {number} index
 */
async function pointerClickCategoryAt(element, index) {
  const label = element.shadowRoot.querySelectorAll('.category-filter label')[index];
  const { left, top, width, height } = label.getBoundingClientRect();
  await sendMouse({ type: 'click', position: [Math.round(left + width / 2), Math.round(top + height / 2)] });
  await resetMouse();
  await elementUpdated(element);
}

async function typeInSearch(element, value) {
  element.shadowRoot.querySelector('cc-input-text').dispatchEvent(new CcInputEvent(value));
  await elementUpdated(element);
}

describe('cc-product-list', () => {
  describe('iconUrl of a product', () => {
    it('does not set the icon-url attribute on the card when the product has no icon', async () => {
      const element = await fixture(html`
        <cc-product-list
          .productsByCategories=${[
            { categoryName: 'Add-ons', products: [{ name: 'Unknown', description: '', url: 'https://example.com' }] },
          ]}
        ></cc-product-list>
      `);

      const card = element.shadowRoot.querySelector('cc-product-card');
      expect(card.hasAttribute('icon-url')).to.equal(false);
    });
  });

  describe('badges of a product', () => {
    it('sets the badges of the card to the badges of the product', async () => {
      const badges = [
        { content: 'Limited', intent: 'warning' },
        { content: 'New', intent: 'info' },
      ];
      const element = await fixture(html`
        <cc-product-list
          .productsByCategories=${[
            { categoryName: 'Add-ons', products: [{ name: 'PostgreSQL', description: '', url: '', badges }] },
          ]}
        ></cc-product-list>
      `);

      const card = element.shadowRoot.querySelector('cc-product-card');
      expect(card.badges).to.deep.equal(badges);
    });

    it('sets an empty array of badges on the card when the product has none', async () => {
      const element = await fixture(html`
        <cc-product-list
          .productsByCategories=${[
            { categoryName: 'Add-ons', products: [{ name: 'PostgreSQL', description: '', url: '' }] },
          ]}
        ></cc-product-list>
      `);

      const card = element.shadowRoot.querySelector('cc-product-card');
      expect(card.badges).to.deep.equal([]);
    });
  });

  describe('additionalText of a product', () => {
    it('sets the additional-text attribute on the card when the product has one', async () => {
      const element = await fixture(html`
        <cc-product-list
          .productsByCategories=${[
            {
              categoryName: 'Add-ons',
              products: [{ name: 'PostgreSQL', description: '', url: '', additionalText: 'Some text' }],
            },
          ]}
        ></cc-product-list>
      `);

      const card = element.shadowRoot.querySelector('cc-product-card');
      expect(card.getAttribute('additional-text')).to.equal('Some text');
    });

    it('does not set the additional-text attribute on the card when the product has none', async () => {
      const element = await fixture(html`
        <cc-product-list
          .productsByCategories=${[
            { categoryName: 'Add-ons', products: [{ name: 'PostgreSQL', description: '', url: '' }] },
          ]}
        ></cc-product-list>
      `);

      const card = element.shadowRoot.querySelector('cc-product-card');
      expect(card.hasAttribute('additional-text')).to.equal(false);
    });
  });

  describe('categoryFilter property', () => {
    it('applies the category filter when the products are set after it', async () => {
      const element = await fixture(html`<cc-product-list category-filter="Tools"></cc-product-list>`);

      element.productsByCategories = PRODUCTS_BY_CATEGORIES;
      await elementUpdated(element);

      expect(getDisplayedCategories(element)).to.deep.equal(['Tools']);
    });
  });

  describe('category radios', () => {
    it('checks the radio of the category filter', async () => {
      const element = await fixture(
        html`<cc-product-list
          .productsByCategories=${PRODUCTS_BY_CATEGORIES}
          category-filter="Tools"
        ></cc-product-list>`,
      );

      expect(getCheckedCategories(element)).to.deep.equal(['Tools']);
    });

    it('applies a category keyed all like any other', async () => {
      const element = await fixture(
        html`<cc-product-list
          .productsByCategories=${[
            { id: 'all', categoryName: 'Everything', products: [generateProduct('PostgreSQL')] },
            { categoryName: 'Tools', products: [generateProduct('Configuration Provider')] },
          ]}
        ></cc-product-list>`,
      );

      await clickCategory(element, 'all');

      expect(getDisplayedCategories(element)).to.deep.equal(['Everything']);
      expect(getCheckedCategories(element)).to.deep.equal(['all']);
    });
  });

  describe('cc-product-list-filter-change event', () => {
    it('reports the key of the clicked category, and null for all categories', async () => {
      const element = await fixture(
        html`<cc-product-list .productsByCategories=${PRODUCTS_BY_CATEGORIES}></cc-product-list>`,
      );
      const filterChangeSpy = createEventSpy(element, CcProductListFilterChangeEvent.TYPE);

      await clickCategory(element, 'databases');
      expect(filterChangeSpy.lastCall.args[0].detail).to.deep.equal({ categoryFilter: 'databases', textFilter: '' });

      await clickCategory(element, 'Tools');
      expect(filterChangeSpy.lastCall.args[0].detail).to.deep.equal({ categoryFilter: 'Tools', textFilter: '' });

      await clickAllCategories(element);
      expect(filterChangeSpy.lastCall.args[0].detail).to.deep.equal({ categoryFilter: null, textFilter: '' });
    });

    it('reports null when the category filter matches no category', async () => {
      const element = await fixture(
        html`<cc-product-list
          .productsByCategories=${PRODUCTS_BY_CATEGORIES}
          category-filter="Databases"
        ></cc-product-list>`,
      );
      const filterChangeSpy = createEventSpy(element, CcProductListFilterChangeEvent.TYPE);

      await typeInSearch(element, 'postgre');

      expect(filterChangeSpy.lastCall.args[0].detail).to.deep.equal({ categoryFilter: null, textFilter: 'postgre' });
    });
  });

  // a scroller that is not positioned, inside an ancestor that is: a radio placed outside of the component would escape
  // the scroller, and focusing it would scroll the ancestor instead
  // see https://github.com/CleverCloud/clever-components/issues/1858
  describe('focus scroll', () => {
    it('does not scroll a positioned ancestor of the scroller when a category is clicked', async () => {
      const frame = await fixture(html`
        <div style="position: relative; height: 300px; overflow: hidden">
          <div class="scroller" style="height: 100%; overflow-y: auto">
            <div style="height: 600px"></div>
            <cc-product-list .productsByCategories=${PRODUCTS_BY_CATEGORIES}></cc-product-list>
            <div style="height: 600px"></div>
          </div>
        </div>
      `);
      const scroller = frame.querySelector('.scroller');
      const element = frame.querySelector('cc-product-list');
      scroller.scrollTop = 600;

      await pointerClickCategoryAt(element, 1);

      expect(getCheckedCategories(element)).to.deep.equal(['databases']);
      expect(frame.scrollTop).to.equal(0);
      expect(scroller.scrollTop).to.equal(600);
    });
  });
});
