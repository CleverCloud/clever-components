import { html } from 'lit';
import { describe, expect, it } from 'vitest';
// eslint-disable-next-line import-x/extensions
import { page, userEvent } from 'vitest/browser';
import { createEventSpy } from '../../../test/helpers/event-helper.js';
import { fixture } from '../../../vitest/lit-fixture.js';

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
  const radio = radios.find((radio) => radio.value === value);
  const label = element.shadowRoot.querySelector(`label[for="${radio.id}"]`);
  await userEvent.click(page.elementLocator(label));
  await element.updateComplete;
}

async function clickAllCategories(element) {
  const radio = element.shadowRoot.querySelector('input[type="radio"][data-all-categories]');
  const label = element.shadowRoot.querySelector(`label[for="${radio.id}"]`);
  await userEvent.click(page.elementLocator(label));
  await element.updateComplete;
}

async function typeInSearch(element, value) {
  const input = element.shadowRoot.querySelector('cc-input-text').shadowRoot.querySelector('input');
  await userEvent.type(page.elementLocator(input), value);
  await element.updateComplete;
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

  describe('categoryFilter property', () => {
    it('applies the category filter when the products are set after it', async () => {
      const element = await fixture(html`<cc-product-list category-filter="Tools"></cc-product-list>`);

      element.productsByCategories = PRODUCTS_BY_CATEGORIES;
      await element.updateComplete;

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
      expect(filterChangeSpy.mock.lastCall[0].detail).to.deep.equal({ categoryFilter: 'databases', textFilter: '' });

      await clickCategory(element, 'Tools');
      expect(filterChangeSpy.mock.lastCall[0].detail).to.deep.equal({ categoryFilter: 'Tools', textFilter: '' });

      await clickAllCategories(element);
      expect(filterChangeSpy.mock.lastCall[0].detail).to.deep.equal({ categoryFilter: null, textFilter: '' });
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

      expect(filterChangeSpy.mock.lastCall[0].detail).to.deep.equal({ categoryFilter: null, textFilter: 'postgre' });
    });
  });
});
