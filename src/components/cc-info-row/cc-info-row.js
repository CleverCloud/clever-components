import { css, html, LitElement } from 'lit';

/**
 * A component that displays a label beside its content or above it when space is limited.
 *
 * Use as a direct child of `<cc-info-list>`. Give any slotted controls their own accessible names.
 *
 * @cssdisplay grid
 *
 * @cssprop {AlignItems} --cc-info-row-align - Sets the vertical alignment of the label and its content when they are side by side. Use `center` when the content is a single line control, like an input or a button (defaults: `start`).
 *
 * @slot - The value, links or controls associated with the label.
 */
export class CcInfoRow extends LitElement {
  static get properties() {
    return {
      /** @required */
      label: { type: String },
    };
  }

  constructor() {
    super();

    /** @type {string} Sets the label for the row. */
    this.label = '';
  }

  render() {
    return html`
      <strong>${this.label}</strong>
      <div class="value"><slot></slot></div>
    `;
  }

  static get styles() {
    return [
      // language=CSS
      css`
        :host {
          align-items: var(--cc-info-row-align, start);
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
          overflow-wrap: anywhere;
        }

        .value {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
          min-width: 0;
        }

        ::slotted(p) {
          margin: 0;
        }
      `,
    ];
  }
}

window.customElements.define('cc-info-row', CcInfoRow);
