import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { skeletonStyles } from '../../styles/skeleton.js';

/**
 * A component that frames a product feature value.
 *
 * Use `<cc-product-feature-list>` to display labeled values.
 *
 * @cssdisplay inline-block
 *
 * @slot - The formatted value to display.
 */
export class CcProductFeatureValue extends LitElement {
  static get properties() {
    return {
      skeleton: { type: Boolean },
    };
  }

  constructor() {
    super();

    /** @type {boolean} Displays the value as a loading placeholder. */
    this.skeleton = false;
  }

  render() {
    return html`<span class=${classMap({ skeleton: this.skeleton })}><slot></slot></span>`;
  }

  static get styles() {
    return [
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: inline-block;
          max-width: 100%;
          overflow-wrap: anywhere;
        }

        span {
          border: 1px solid var(--cc-color-border-neutral, #bfbfbf);
          border-radius: var(--cc-border-radius-small, 0.25em);
          display: block;
          font-weight: bold;
          padding: var(--cc-spacing-0, 0.125em) var(--cc-spacing-2, 0.35em);
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-product-feature-value', CcProductFeatureValue);
