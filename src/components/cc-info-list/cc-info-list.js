import { css, html, LitElement } from 'lit';
import '../cc-info-row/cc-info-row.js';

/**
 * A component that stacks information rows with separators between them.
 *
 * All rows share the same column layout. When the list is `32em` wide or narrower, each label moves above its content.
 *
 * Only render the rows you want to show. Omit optional rows from the DOM instead of using `hidden` or `display: none`.
 * Separators follow DOM order, so hiding the first row leaves a separator above the first visible row.
 *
 * @cssdisplay flex
 *
 * @slot - The `<cc-info-row>` elements to display, in order.
 */
export class CcInfoList extends LitElement {
  render() {
    return html`<slot></slot>`;
  }

  static get styles() {
    return [
      // language=CSS
      css`
        :host {
          container-type: inline-size;
          display: flex;
          flex-direction: column;
        }

        ::slotted(cc-info-row) {
          grid-template-columns: min(33%, 21em) minmax(0, 1fr);
          padding-block: var(--cc-spacing-5, 1em);
        }

        ::slotted(cc-info-row:not(:first-of-type)) {
          border-top: 1px solid var(--cc-color-border-neutral-weak, #e7e7e7);
        }

        @container (max-width: 32em) {
          ::slotted(cc-info-row) {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `,
    ];
  }
}

window.customElements.define('cc-info-list', CcInfoList);
