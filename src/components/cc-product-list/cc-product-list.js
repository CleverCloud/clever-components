import { css, html, LitElement } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { accessibilityStyles } from '../../styles/accessibility.js';
import { i18n } from '../../translations/translation.js';
import '../cc-badge/cc-badge.js';
import '../cc-icon/cc-icon.js';
import '../cc-input-text/cc-input-text.js';
import '../cc-product-card/cc-product-card.js';
import { CcProductListFilterChangeEvent } from './cc-product-list.events.js';
import { ProductsController } from './products-controller.js';

/**
 * @import { ProductsCategory } from './cc-product-list.types.js'
 * @import { TemplateResult, PropertyValues } from 'lit'
 */

/**
 * A component that displays a list of products in sections and allows to search and filter through it.
 *
 * @cssdisplay block
 *
 * @cssprop {Color} --cc-product-list-category-title-color - The color of the category title (defaults: `inherit`)
 */
export class CcProductList extends LitElement {
  static get properties() {
    return {
      categoryFilter: { type: String, attribute: 'category-filter' },
      productsByCategories: { type: Array, attribute: 'products-by-categories' },
      textFilter: { type: String, attribute: 'text-filter' },
    };
  }

  constructor() {
    super();

    /** @type {string|null} the category to prefilter by: its id, or its name when it has no id. A value that matches no category shows all categories. */
    this.categoryFilter = null;

    /** @type {ProductsCategory[]} the list of products in their respective categories.  */
    this.productsByCategories = [];

    /** @type {string} a string to presearch through the list */
    this.textFilter = '';

    /** @type {ProductsController} */
    this._productsCrtl = new ProductsController(this);
  }

  /**
   * `categoryFilter` may match no category, so we report the category the list actually applies rather
   * than the one that was asked for.
   */
  _dispatchFilterChange() {
    this.dispatchEvent(
      new CcProductListFilterChangeEvent({
        categoryFilter: this._productsCrtl.getCurrentCategory(),
        textFilter: this.textFilter ?? '',
      }),
    );
  }

  /**
   * @param {Event & { target: HTMLInputElement }} e
   */
  _onCategoryChange(e) {
    // A category key can be any string, so the marker attribute, not the value, tells us the filter was cleared.
    this.categoryFilter = e.target.dataset.allCategories != null ? null : e.target.value;
    // `willUpdate` would only apply this on the next update, too late for the event to report the truth.
    this._productsCrtl.setCategoryFilter(this.categoryFilter);
    this._dispatchFilterChange();
  }

  /**
   * @param {CcInputEvent} event
   */
  _onSearchInput({ detail: value }) {
    this.textFilter = value;
    this._dispatchFilterChange();
  }

  /**
   * @param {PropertyValues<CcProductList>} changedProperties
   */
  willUpdate(changedProperties) {
    if (changedProperties.has('productsByCategories')) {
      this._productsCrtl.productsByCategories = this.productsByCategories;
    }

    // Setting the products resets the category filter, so we apply it again.
    if (changedProperties.has('categoryFilter') || changedProperties.has('productsByCategories')) {
      this._productsCrtl.setCategoryFilter(this.categoryFilter);
    }
    if (changedProperties.has('textFilter')) {
      this._productsCrtl.textFilter = this.textFilter;
    }
  }

  render() {
    const categories = this._productsCrtl.getCategories();

    return html`
      <div class="search-form">
        <cc-input-text
          label="${i18n('cc-product-list.search-label')}"
          value="${this.textFilter ?? ''}"
          @cc-input="${this._onSearchInput}"
        ></cc-input-text>
        <fieldset class="category-filter">
          <legend class="visually-hidden">${i18n('cc-product-list.filter-category-legend')}</legend>
          ${this._renderCategory(
            'category-all',
            i18n('cc-product-list.all-label'),
            null,
            this._productsCrtl.getCurrentCategory() == null,
          )}
          ${categories.map((c, index) => this._renderCategory(`category-${index}`, c.categoryName, c.key, c.toggled))}
        </fieldset>
      </div>
      <div class="products">${this._renderProductsByCategories()}</div>
    `;
  }

  /**
   * @param {string} id links the radio to its label, built from the position so that it stays unique whatever the label
   * @param {string} label
   * @param {string|null} categoryKey the category to filter by, `null` for the radio that shows all categories
   * @param {boolean} isToggled
   * @returns {TemplateResult}
   */
  _renderCategory(id, label, categoryKey, isToggled) {
    return html`
      <input
        type="radio"
        id="${id}"
        .value=${categoryKey ?? ''}
        ?data-all-categories=${categoryKey == null}
        .checked=${isToggled}
        name="category-filter"
        class="visually-hidden"
        @change=${this._onCategoryChange}
      />
      <label for="${id}">
        <cc-badge weight="${isToggled ? 'dimmed' : 'outlined'}" intent="info">${label} </cc-badge>
      </label>
    `;
  }

  _renderProductsByCategories() {
    const productsByCategories = this._productsCrtl.getFilteredProductsByCategories();

    if (productsByCategories.length === 0) {
      return html` <p class="search-empty">${i18n('cc-product-list.search-empty')}</p> `;
    }

    return productsByCategories.map(
      (productsCategory) => html`
        <div class="category">
          <div class="category-title">
            ${productsCategory.icon != null
              ? html` <cc-icon .icon="${productsCategory.icon}" class="category-icon"></cc-icon> `
              : ''}
            <div class="category-name">${productsCategory.categoryName}</div>
          </div>
          <div class="category-products">
            ${productsCategory.products.map(
              (p) => html`
                <cc-product-card
                  name="${p.name}"
                  description="${p.description}"
                  icon-url="${ifDefined(p.iconUrl)}"
                  .badges="${p.badges ?? []}"
                  additional-text="${ifDefined(p.additionalText)}"
                  url="${p.url}"
                  product-status="${p.productStatus}"
                ></cc-product-card>
              `,
            )}
          </div>
        </div>
      `,
    );
  }

  static get styles() {
    return [
      accessibilityStyles,
      // language=CSS
      css`
        :host {
          display: block;
        }

        .category-name {
          font-size: 1.5em;
          font-weight: bold;
          line-height: 1;
        }

        .category-products {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
          grid-template-columns: repeat(auto-fill, minmax(20em, 1fr));
        }

        .category-title {
          align-items: center;
          color: var(--cc-product-list-category-title-color);
          column-gap: var(--cc-spacing-1, 0.25em);
          display: flex;
          margin-block-end: var(--cc-spacing-3, 0.5em);
        }

        /*
         * Positioned so that the hidden radios stay next to the categories, whatever the host page around.
         * Without it, they are placed against a positioned ancestor of the host page: they do not scroll with the categories,
         * and focusing one scrolls that ancestor.
         */
        .category-filter {
          border: none;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-1, 0.25em);
          padding: 0;
          position: relative;
        }

        label:hover {
          cursor: pointer;

          --cc-color-bg-primary: var(--cc-color-text-primary-strong);
        }

        input[type='radio']:focus-visible + label cc-badge {
          outline: var(--cc-focus-outline, #000 solid 2px);
          outline-offset: var(--cc-focus-outline-offset, 2px);
        }

        .category-icon {
          --cc-icon-size: 1.75em;
        }

        .search-empty {
          font-style: italic;
        }

        .search-form {
          display: flex;
          flex-direction: column;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .search-form + .products {
          margin-block-start: var(--cc-spacing-7, 1.5em);
        }

        .category + .category {
          margin-block-start: var(--cc-spacing-7, 1.5em);
        }
      `,
    ];
  }
}

window.customElements.define('cc-product-list', CcProductList);
