import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { createRef, ref } from 'lit/directives/ref.js';
import {
  iconRemixInformationFill as iconInfo,
  iconRemixLoopLeftLine as iconRenewal,
  iconRemixSettings_3Line as iconSettings,
} from '../../assets/cc-remix.icons.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { formSubmit } from '../../lib/form/form-submit-directive.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-badge/cc-badge.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-dialog-confirm-actions/cc-dialog-confirm-actions.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-info-row/cc-info-row.js';
import '../cc-input-number/cc-input-number.js';
import '../cc-input-text/cc-input-text.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import { CcMateriaTsTokenRenewalPeriodChangeEvent } from './cc-materia-ts-token-list.events.js';

/**
 * @import { MateriaTsManagedToken, MateriaTsTokenListState, MateriaTsTokenListStateLoaded, MateriaTsTokenListStateUpdatingRenewalPeriod } from './cc-materia-ts-token-list.types.js'
 * @import { FormDataMap } from '../../lib/form/form.types.js'
 * @import { PropertyValues } from 'lit'
 * @import { Ref } from 'lit/directives/ref.js'
 */

/** @type {MateriaTsManagedToken} */
const SKELETON_TOKEN = {
  readToken: fakeString(20),
  writeToken: fakeString(20),
  lastRenewalDate: '2025-08-06T15:03:00Z',
  nextRenewalDate: '2025-08-06T15:03:00Z',
  renewalPeriod: 1,
  minRenewalPeriod: 1,
  maxRenewalPeriod: 1,
};

/**
 * A component displaying the read / write token pair Clever Cloud manages for a Materia TS add-on, and when it is renewed.
 *
 * ## Details
 *
 * * The renewal period is how long **before they expire** the tokens are renewed. It is not the time between two renewals.
 *
 * @cssdisplay block
 */
export class CcMateriaTsTokenList extends LitElement {
  static get properties() {
    return {
      state: { type: Object, attribute: false },
      _isDialogOpen: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();

    /** @type {MateriaTsTokenListState} Sets the state of the managed tokens. */
    this.state = { type: 'loading' };

    /** @type {boolean} */
    this._isDialogOpen = false;

    /** @type {Ref<HTMLFormElement>} */
    this._formRef = createRef();
  }

  _onDialogOpen() {
    this._isDialogOpen = true;
  }

  _onDialogClose() {
    this._isDialogOpen = false;
  }

  /** @param {FormDataMap} formData */
  _onRenewalPeriodSubmit(formData) {
    this.dispatchEvent(new CcMateriaTsTokenRenewalPeriodChangeEvent(Number(formData['renewal-period'])));
  }

  /** @param {PropertyValues<CcMateriaTsTokenList>} changedProperties */
  willUpdate(changedProperties) {
    const wasUpdating = changedProperties.get('state')?.type === 'updating-renewal-period';
    const isUpdating = this.state.type === 'updating-renewal-period';
    if ((wasUpdating && !isUpdating) || this.state.type === 'loading' || this.state.type === 'error') {
      this._isDialogOpen = false;
    }
  }

  render() {
    if (this.state.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-materia-ts-token-list.error')}></cc-notice>`;
    }

    const skeleton = this.state.type === 'loading';
    const { readToken, writeToken, lastRenewalDate, nextRenewalDate, renewalPeriod } =
      this.state.type === 'loading' ? SKELETON_TOKEN : this.state;

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-materia-ts-token-list.heading')}</div>
        <cc-badge slot="header-right" intent="info" .icon=${iconRenewal}>
          ${i18n('cc-materia-ts-token-list.automatic-renewal')}
        </cc-badge>
        <div slot="content">
          <p>${i18n('cc-materia-ts-token-list.description')}</p>
          <cc-info-list>
            ${this._renderToken(i18n('cc-materia-ts-token-list.read-token.label'), readToken, skeleton)}
            ${this._renderToken(i18n('cc-materia-ts-token-list.write-token.label'), writeToken, skeleton)}
            <cc-info-row label=${i18n('cc-materia-ts-token-list.last-renewal.label')}>
              <p class=${classMap({ skeleton })}>
                ${lastRenewalDate != null
                  ? i18n('cc-materia-ts-token-list.last-renewal.value', { date: lastRenewalDate })
                  : i18n('cc-materia-ts-token-list.last-renewal.never')}
              </p>
            </cc-info-row>
            <cc-info-row label=${i18n('cc-materia-ts-token-list.next-renewal.label')}>
              <p class=${classMap({ skeleton })}>
                ${nextRenewalDate != null
                  ? i18n('cc-materia-ts-token-list.next-renewal.value', { date: nextRenewalDate })
                  : i18n('cc-materia-ts-token-list.next-renewal.never')}
              </p>
            </cc-info-row>
            <cc-info-row label=${i18n('cc-materia-ts-token-list.renewal-period.label')}>
              <p class=${classMap({ skeleton })}>
                ${i18n('cc-materia-ts-token-list.renewal-period.value', { days: renewalPeriod })}
              </p>
              <cc-button
                link
                a11y-name=${i18n('cc-materia-ts-token-list.renewal-period.configure.a11y-name')}
                .icon=${iconSettings}
                ?skeleton=${skeleton}
                ?waiting=${this.state.type === 'updating-renewal-period'}
                @cc-click=${this._onDialogOpen}
              >
                ${i18n('cc-materia-ts-token-list.renewal-period.configure')}
              </cc-button>
            </cc-info-row>
          </cc-info-list>
        </div>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/materia-ts')} .icon=${iconInfo}>
            ${i18n('cc-materia-ts-token-list.doc-link')}
          </cc-link>
        </div>
      </cc-block>
      ${this._isDialogOpen && this.state.type !== 'loading' ? this._renderDialog(this.state) : ''}
    `;
  }

  /**
   * @param {string} label
   * @param {string} token
   * @param {boolean} skeleton
   */
  _renderToken(label, token, skeleton) {
    return html`
      <cc-info-row label=${label}>
        <cc-input-text
          label=${label}
          hidden-label
          clipboard
          secret
          readonly
          .value=${token}
          ?skeleton=${skeleton}
        ></cc-input-text>
      </cc-info-row>
    `;
  }

  /** @param {MateriaTsTokenListStateLoaded | MateriaTsTokenListStateUpdatingRenewalPeriod} state */
  _renderDialog({ type, renewalPeriod, minRenewalPeriod, maxRenewalPeriod }) {
    const waiting = type === 'updating-renewal-period';

    return html`
      <cc-dialog
        heading=${i18n('cc-materia-ts-token-list.dialog.heading')}
        open
        closed-by=${waiting ? 'none' : 'any'}
        ?hidden-close-button=${waiting}
        @cc-close=${this._onDialogClose}
      >
        <form ${formSubmit(this._onRenewalPeriodSubmit.bind(this))} ${ref(this._formRef)}>
          <div class="dialog-form">
            <cc-input-number
              name="renewal-period"
              label=${i18n('cc-materia-ts-token-list.dialog.input.label')}
              controls
              required
              min=${minRenewalPeriod}
              max=${maxRenewalPeriod}
              .value=${renewalPeriod}
              ?readonly=${waiting}
            >
              <p slot="help">
                ${i18n('cc-materia-ts-token-list.dialog.input.help', {
                  min: minRenewalPeriod,
                  max: maxRenewalPeriod,
                })}
              </p>
            </cc-input-number>
            <cc-notice intent="warning" message=${i18n('cc-materia-ts-token-list.dialog.warning')}></cc-notice>
          </div>
          <cc-dialog-confirm-actions
            submit-label=${i18n('cc-materia-ts-token-list.dialog.submit')}
            ?waiting=${waiting}
            @cc-confirm=${() => this._formRef.value.requestSubmit()}
          ></cc-dialog-confirm-actions>
        </form>
      </cc-dialog>
    `;
  }

  static get styles() {
    return [
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: block;
        }

        p {
          margin: 0;
        }

        cc-info-list {
          --cc-info-row-align: center;
        }

        cc-info-row cc-input-text {
          flex: 0 1 22em;
          min-width: 0;
        }

        .dialog-form {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-materia-ts-token-list', CcMateriaTsTokenList);
