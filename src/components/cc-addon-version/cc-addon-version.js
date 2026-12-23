import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { createRef, ref } from 'lit/directives/ref.js';
import { iconRemixSettings_3Line as iconUpdate } from '../../assets/cc-remix.icons.js';
import { formSubmit } from '../../lib/form/form-submit-directive.js';
import { accessibilityStyles } from '../../styles/accessibility.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-button/cc-button.js';
import '../cc-dialog-confirm-actions/cc-dialog-confirm-actions.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-link/cc-link.js';
import '../cc-select/cc-select.js';
import { CcAddonVersionChangeEvent } from './cc-addon-version.events.js';

/**
 * @import { AddonVersionState, AddonVersionStateRequestingUpdate, AddonVersionStateUpdateAvailable } from './cc-addon-version.types.js'
 * @import { PropertyValues } from 'lit'
 * @import { Ref } from 'lit/directives/ref.js'
 */

/**
 * A component that displays the installed add-on version and lets users request an update.
 *
 * @cssdisplay flex
 */
export class CcAddonVersion extends LitElement {
  static get properties() {
    return {
      skeleton: { type: Boolean },
      /** @required */
      state: { type: Object, attribute: false },
      _isDialogOpen: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();

    /** @type {boolean} Displays the installed version as a loading placeholder. */
    this.skeleton = false;

    /** @type {AddonVersionState|null} Sets the installed version and available updates. */
    this.state = null;

    this._isDialogOpen = false;

    /** @type {Ref<HTMLElement>} */
    this._versionRef = createRef();

    /** @type {Ref<HTMLFormElement>} */
    this._formRef = createRef();
  }

  _onDialogOpen() {
    this._isDialogOpen = true;
  }

  _onDialogClose() {
    this._isDialogOpen = false;
  }

  /** @param {{ version: string }} formData */
  _onUpdateRequested({ version }) {
    this.dispatchEvent(new CcAddonVersionChangeEvent(version));
  }

  /** @param {PropertyValues<CcAddonVersion>} changedProperties */
  willUpdate(changedProperties) {
    const wasUpdating = changedProperties.get('state')?.type === 'requesting-update';
    const updateFinished = wasUpdating && this.state?.type !== 'requesting-update';
    if (updateFinished || this.skeleton || this.state == null || this.state.type === 'up-to-date') {
      this._isDialogOpen = false;
    }
  }

  render() {
    if (this.state == null) {
      return null;
    }

    return html`
      <p class=${classMap({ skeleton: this.skeleton })} tabindex="-1" ${ref(this._versionRef)}>
        ${this.state.installed}
      </p>
      ${!this.skeleton && this.state.type !== 'up-to-date'
        ? html`
            <cc-button
              primary
              outlined
              .icon=${iconUpdate}
              ?waiting=${this.state.type === 'requesting-update'}
              @cc-click=${this._onDialogOpen}
            >
              ${i18n('cc-addon-version.btn')}
            </cc-button>
            ${this._isDialogOpen ? this._renderDialog(this.state) : ''}
          `
        : ''}
    `;
  }

  /** @param {AddonVersionStateUpdateAvailable | AddonVersionStateRequestingUpdate} version */
  _renderDialog({ type, available, installed, changelogLink, latest }) {
    const options = available.map((version) => ({ label: version, value: version }));
    const waiting = type === 'requesting-update';

    return html`
      <cc-dialog
        heading=${i18n('cc-addon-version.dialog.heading')}
        open
        @cc-close=${this._onDialogClose}
        @cc-focus-restoration-fail=${() => this._versionRef.value?.focus()}
      >
        <div class="dialog-desc">${i18n('cc-addon-version.dialog.desc', { url: changelogLink })}</div>
        <form ${formSubmit(this._onUpdateRequested.bind(this))} ${ref(this._formRef)}>
          <div class="dialog-form">
            <p class="version-from">
              <strong>${i18n('cc-addon-version.dialog.select.desc')}</strong>
              <span>${installed}</span>
            </p>
            <cc-select
              .options=${options}
              .label=${i18n('cc-addon-version.dialog.select.label')}
              .value=${latest}
              .resetValue=${latest}
              name="version"
              inline
              ?disabled=${waiting}
            >
              <p slot="help" class="visually-hidden">
                ${i18n('cc-addon-version.dialog.select.help', { currentVersion: installed })}
              </p>
            </cc-select>
          </div>
          <cc-dialog-confirm-actions
            submit-label=${i18n('cc-addon-version.dialog.btn.submit')}
            ?waiting=${waiting}
            @cc-confirm=${() => this._formRef.value.requestSubmit()}
          ></cc-dialog-confirm-actions>
        </form>
      </cc-dialog>
    `;
  }

  static get styles() {
    return [
      accessibilityStyles,
      skeletonStyles,
      // language=CSS
      css`
        :host {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-5, 1em);
        }

        p {
          margin: 0;
        }

        p:focus-visible {
          outline: var(--cc-focus-outline, #000 solid 2px);
          outline-offset: var(--cc-focus-outline-offset, 2px);
        }

        .dialog-desc {
          margin-bottom: var(--cc-spacing-6, 1.25em);
        }

        .dialog-form {
          align-items: baseline;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em) var(--cc-spacing-5, 1em);
        }

        .version-from {
          display: flex;
          gap: var(--cc-spacing-5, 1em);
        }

        cc-select {
          column-gap: var(--cc-spacing-5, 1em);
          flex: 1 1 auto;
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-addon-version', CcAddonVersion);
