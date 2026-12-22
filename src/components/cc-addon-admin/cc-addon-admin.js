import { css, html, LitElement } from 'lit';
import { Validation } from '../../lib/form/validation.js';
import { accessibilityStyles } from '../../styles/accessibility.js';
import { i18n } from '../../translations/translation.js';
import '../cc-block-section/cc-block-section.js';
import '../cc-block/cc-block.js';
import '../cc-dialog-confirm-form/cc-dialog-confirm-form.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-input-text/cc-input-text.js';
import '../cc-loader/cc-loader.js';
import '../cc-notice/cc-notice.js';
import { CcAddonDeleteEvent, CcAddonNameChangeEvent, CcAddonTagsChangeEvent } from './cc-addon-admin.events.js';

/**
 * @import { AddonAdminState, AddonAdminStateLoaded, AddonAdminStateLoading, AddonAdminStateSaving } from './cc-addon-admin.types.js'
 * @import { CcTagsChangeEvent } from '../cc-input-text/cc-input-text.events.js'
 * @import { TemplateResult, PropertyValues } from 'lit'
 */

/**
 * A component displaying the admin interface of an add-on to edit its name or delete the add-on.
 *
 * @cssdisplay block
 *
 * @slot danger-zone - Additional content displayed within the danger zone description, e.g. a warning or the reason why the add-on cannot be deleted.
 */
export class CcAddonAdmin extends LitElement {
  static get properties() {
    return {
      noDangerZoneBackupText: { type: Boolean, attribute: 'no-danger-zone-backup-text' },
      noDangerZoneVmText: { type: Boolean, attribute: 'no-danger-zone-vm-text' },
      noDelete: { type: Boolean, attribute: 'no-delete' },
      state: { type: Object },
      _isDialogOpen: { type: Boolean, state: true },
      _name: { type: String, state: true },
      _tags: { type: Array, state: true },
    };
  }

  constructor() {
    super();

    /** @type {boolean} Hides the text about backups within the danger zone when set to `true` */
    this.noDangerZoneBackupText = false;

    /** @type {boolean} Hides the text about VM delay within the danger zone when set to `true` */
    this.noDangerZoneVmText = false;

    /** @type {boolean} Hides the delete button and the default danger zone texts when set to `true` */
    this.noDelete = false;

    /** @type {AddonAdminState} Sets the state of the component */
    this.state = { type: 'loading' };

    /** @type {string|null} Sets the value of the `name` input field */
    this._name = null;

    /** @type {string[]|null} Sets the value of the `tags` input field */
    this._tags = null;

    this._addonNameConfirmationValidator = {
      /**
       * @param {string} value
       * @return {Validation}
       */
      validate: (value) => {
        if (this.state.type === 'loaded' && this.state.name === value) {
          return Validation.VALID;
        }

        return Validation.invalid('no-match');
      },
    };
  }

  _onDeleteRequest() {
    this._isDialogOpen = true;
  }

  /** @private */
  _onDeleteSubmit() {
    if (this.state.type === 'loaded') {
      this.dispatchEvent(new CcAddonDeleteEvent({ id: this.state.id, name: this.state.name }));
    }
  }

  /**
   * @param {CcInputEvent} event
   * @private
   */
  _onNameInput({ detail: name }) {
    this._name = name;
  }

  /** @private */
  _onNameSubmit() {
    this.dispatchEvent(new CcAddonNameChangeEvent({ name: this._name }));
  }

  /**
   * @param {CcTagsChangeEvent} event
   * @private
   */
  _onTagsInput({ detail: tags }) {
    this._tags = tags;
  }

  /** @private */
  _onTagsSubmit() {
    this.dispatchEvent(new CcAddonTagsChangeEvent({ tags: this._tags }));
  }

  _onDialogClose() {
    this._isDialogOpen = false;
  }

  /**
   * @param {PropertyValues<CcAddonAdmin>} changedProperties
   */
  willUpdate(changedProperties) {
    if (!changedProperties.has('state')) {
      return;
    }

    // Fields are only reset when the actual name / tags change.
    // This way, what the user typed is kept while saving and when saving fails.
    const previousState = changedProperties.get('state');
    const previousName = previousState != null && 'name' in previousState ? previousState.name : null;
    const previousTags = previousState != null && 'tags' in previousState ? previousState.tags : null;

    if ('name' in this.state && this.state.name !== previousName) {
      this._name = this.state.name;
    }

    if ('tags' in this.state && this.state.tags !== previousTags) {
      this._tags = this.state.tags;
    }
  }

  /** @param {PropertyValues<CcAddonAdmin>} changedProperties */
  updated(changedProperties) {
    // when the add-on has been deleted, we need to close the dialog & reset the form
    const previousState = changedProperties.get('state');
    const wasDeleting = previousState?.type === 'deleting';
    const isNotDeleting = this.state.type !== 'deleting';
    if (wasDeleting && isNotDeleting) {
      this._isDialogOpen = false;
    }
  }

  render() {
    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-admin.admin')}</div>

        ${this.state.type === 'error'
          ? html`
              <cc-notice slot="content" intent="warning" message="${i18n('cc-addon-admin.error-loading')}"></cc-notice>
            `
          : ''}
        ${this.state.type !== 'error' ? this._renderContent(this.state) : ''}
      </cc-block>
    `;
  }

  /**
   * @param {AddonAdminStateLoaded|AddonAdminStateLoading|AddonAdminStateSaving} state
   * @returns {TemplateResult}
   * @private
   */
  _renderContent(state) {
    const isSkeleton = state.type === 'loading';
    const isSaving = state.type === 'updating-tags' || state.type === 'updating-name' || state.type === 'deleting';
    const isFormDisabled = state.type === 'loading' || isSaving;
    const shouldShowBackupsText = !this.noDangerZoneBackupText;
    const shouldShowVmText = !this.noDangerZoneVmText;

    return html`
      <cc-block-section slot="content-body">
        <div slot="title">${i18n('cc-addon-admin.heading.name')}</div>
        <div slot="info"></div>
        <div class="one-line-form">
          <cc-input-text
            label="${i18n('cc-addon-admin.input.name')}"
            ?skeleton=${isSkeleton}
            ?readonly=${isFormDisabled}
            .value=${this._name}
            @cc-input=${this._onNameInput}
            @cc-request-submit=${this._onNameSubmit}
          ></cc-input-text>
          <cc-button
            primary
            ?skeleton=${isSkeleton}
            ?disabled=${isFormDisabled && state.type !== 'updating-name'}
            ?waiting=${state.type === 'updating-name'}
            @cc-click=${this._onNameSubmit}
            >${i18n('cc-addon-admin.update')}</cc-button
          >
        </div>
      </cc-block-section>

      <cc-block-section slot="content-body">
        <div slot="title">${i18n('cc-addon-admin.heading.tags')}</div>
        <div slot="info">${i18n('cc-addon-admin.tags-description')}</div>
        <div class="one-line-form">
          <cc-input-text
            label="${i18n('cc-addon-admin.input.tags')}"
            ?skeleton=${isSkeleton}
            ?readonly=${isFormDisabled}
            .tags=${this._tags}
            placeholder="${i18n('cc-addon-admin.tags-empty')}"
            @cc-tags-change=${this._onTagsInput}
            @cc-request-submit=${this._onTagsSubmit}
          ></cc-input-text>
          <cc-button
            primary
            ?skeleton=${isSkeleton}
            ?disabled=${isFormDisabled && state.type !== 'updating-tags'}
            ?waiting=${state.type === 'updating-tags'}
            @cc-click=${this._onTagsSubmit}
            >${i18n('cc-addon-admin.tags-update')}</cc-button
          >
        </div>
      </cc-block-section>

      <cc-block-section slot="content-body">
        <div slot="title" class="danger">${i18n('cc-addon-admin.danger-zone')}</div>
        <div slot="info" class="danger-desc">
          ${!this.noDelete
            ? html`
                <p>
                  <span>${i18n('cc-addon-admin.delete-disclaimer')}</span>
                  ${shouldShowVmText && shouldShowBackupsText
                    ? html`<span>${i18n('cc-addon-admin.delete-vm-and-backups')}</span>`
                    : ''}
                  ${shouldShowVmText && !shouldShowBackupsText
                    ? html`<span>${i18n('cc-addon-admin.delete-vm')}</span>`
                    : ''}
                  ${shouldShowBackupsText && !shouldShowVmText
                    ? html`<span>${i18n('cc-addon-admin.delete-backups')}</span>`
                    : ''}
                </p>
              `
            : ''}
          <slot name="danger-zone"></slot>
        </div>
        ${!this.noDelete
          ? html`
              <div>
                <cc-button
                  danger
                  ?skeleton=${isSkeleton}
                  ?disabled=${isFormDisabled && state.type !== 'deleting'}
                  ?waiting=${state.type === 'deleting'}
                  @cc-click=${this._onDeleteRequest}
                  >${i18n('cc-addon-admin.delete')}</cc-button
                >
              </div>
            `
          : ''}
      </cc-block-section>

      ${!this.noDelete && (this.state.type === 'loaded' || this.state.type === 'deleting')
        ? this._renderDeleteConfirmationDialog(this.state.name, this.state.type === 'deleting', this._isDialogOpen)
        : ''}
    `;
  }

  /**
   * @param {string} addonName
   * @param {boolean} isDeleting
   * @param {boolean} isOpen
   */
  _renderDeleteConfirmationDialog(addonName, isDeleting, isOpen) {
    return html`
      <cc-dialog
        ?open=${isOpen}
        slot="content-body"
        @cc-close=${this._onDialogClose}
        heading="${i18n('cc-addon-admin.delete.dialog.heading')}"
        @cc-confirm=${this._onDeleteSubmit}
      >
        <p>${i18n('cc-addon-admin.delete.dialog.desc')}</p>
        <cc-dialog-confirm-form
          confirm-text-to-input="${addonName}"
          confirm-input-label="${i18n('cc-addon-admin.delete.dialog.label')}"
          submit-label="${i18n('cc-addon-admin.delete.dialog.confirm')}"
          submit-intent="danger"
          autofocus-input
          ?waiting="${isDeleting}"
        ></cc-dialog-confirm-form>
      </cc-dialog>
    `;
  }

  static get styles() {
    return [
      accessibilityStyles,
      // language=CSS
      css`
        :host {
          display: block;
        }

        .one-line-form {
          display: flex;
        }

        .one-line-form cc-input-text {
          flex: 1 1 10em;
          margin-right: var(--cc-spacing-3, 0.5em);
        }

        .one-line-form cc-button {
          margin-top: var(--cc-margin-top-btn-horizontal-form);
        }

        .danger-desc {
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .danger-desc p,
        ::slotted([slot='danger-zone']) {
          margin: 0;
        }

        dialog {
          border: none;
          border-radius: var(--cc-border-radius-small, 0.25em);
          box-shadow: 2px 4px 8px 0 rgb(0 0 0 / 12%);
          box-sizing: border-box;
          padding: var(--cc-spacing-10, 3em);
          width: min(38em, 80%);
        }

        /* stylelint-disable-next-line media-feature-range-notation */
        @media screen and (max-width: 38em) {
          dialog {
            padding: var(--cc-spacing-5, 1em);
          }
        }

        ::backdrop {
          background: rgb(30 30 30 / 55%);
        }

        @supports (backdrop-filter: blur(5px)) {
          ::backdrop {
            backdrop-filter: blur(5px);
            background: rgb(30 30 30 / 35%);
          }
        }

        .dialog-close {
          background: none;
          border: none;
          border-radius: var(--cc-border-radius-small, 0.25em);
          color: var(--cc-color-text-weak);
          cursor: pointer;
          padding: var(--cc-spacing-3, 0.5em);
          position: absolute;
          right: 1.5em;
          top: 1.5em;

          --cc-icon-size: 1.4em;
        }

        .dialog-close:disabled {
          opacity: var(--cc-opacity-when-disabled, 0.65);
        }

        /* stylelint-disable-next-line media-feature-range-notation */
        @media screen and (max-width: 38em) {
          .dialog-close {
            right: 0.5em;
            top: 0.5em;
          }
        }

        .dialog-close:focus-visible {
          outline: var(--cc-focus-outline);
          outline-offset: var(--cc-focus-outline-offset, 2px);
        }

        .dialog-heading {
          border-bottom: solid 1px var(--cc-color-border-neutral-weak);
          color: var(--cc-color-text-primary-strongest);
          font-weight: bold;
          margin-bottom: var(--cc-spacing-6, 1.25em);
          padding-bottom: var(--cc-spacing-6, 1.25em);
        }

        .dialog-desc {
          margin-bottom: var(--cc-spacing-6, 1.25em);
        }

        .dialog-form {
          display: grid;
        }

        .dialog-form__actions {
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-5, 1em);
          justify-content: end;
          margin-top: var(--cc-spacing-10, 3em);
        }

        /* stylelint-disable-next-line media-feature-range-notation */
        @media screen and (max-width: 38em) {
          .dialog-form__actions {
            display: grid;
            justify-content: stretch;
            margin-top: var(--cc-spacing-8, 2em);
          }
        }
      `,
    ];
  }
}

window.customElements.define('cc-addon-admin', CcAddonAdmin);
