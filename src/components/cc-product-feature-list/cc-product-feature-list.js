import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import '../cc-product-feature-value/cc-product-feature-value.js';

/**
 * A component that groups labeled product features in a single description list.
 *
 * @cssdisplay block
 */
export class CcProductFeatureList extends LitElement {
  static get properties() {
    return {
      features: { type: Array },
      skeleton: { type: Boolean },
    };
  }

  constructor() {
    super();

    /** @type {Array<{ label: string, value: string }>} Sets the labels and formatted values to display, in order. */
    this.features = [];

    /** @type {boolean} Displays all labels and values as loading placeholders. */
    this.skeleton = false;
  }

  render() {
    const skeleton = this.skeleton;

    return html`
      <dl>
        ${this.features.map(
          ({ label, value }) => html`
            <div>
              <dt class=${classMap({ skeleton })}>${label}</dt>
              <dd><cc-product-feature-value ?skeleton=${skeleton}>${value}</cc-product-feature-value></dd>
            </div>
          `,
        )}
      </dl>
    `;
  }

  static get styles() {
    return [
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: block;
          max-width: 100%;
          overflow-wrap: anywhere;
        }

        dl {
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-4, 0.75em) var(--cc-spacing-7, 1.5em);
          margin: 0;
        }

        div {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
        }

        dd {
          display: flex;
          margin: 0;
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-product-feature-list', CcProductFeatureList);
