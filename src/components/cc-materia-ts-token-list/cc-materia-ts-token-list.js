import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { createRef, ref } from 'lit/directives/ref.js';
import {
  iconRemixCalendar_2Fill as iconCreation,
  iconRemixEditLine as iconEdit,
  iconRemixInformationLine as iconExpiration,
  iconRemixFilter_3Line as iconFilter,
  iconRemixCodeSSlashLine as iconId,
  iconRemixInformationFill as iconInfo,
  iconRemixEyeFill as iconRead,
  iconRemixLoopLeftLine as iconRenewal,
  iconRemixSettings_3Line as iconSettings,
  iconRemixPencilLine as iconWrite,
} from '../../assets/cc-remix.icons.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { formSubmit } from '../../lib/form/form-submit-directive.js';
import { isExpirationClose } from '../../lib/tokens.js';
import { isStringEmpty } from '../../lib/utils.js';
import { accessibilityStyles } from '../../styles/accessibility.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-badge/cc-badge.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-dialog-confirm-actions/cc-dialog-confirm-actions.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-icon/cc-icon.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-info-row/cc-info-row.js';
import '../cc-input-number/cc-input-number.js';
import '../cc-input-text/cc-input-text.js';
import '../cc-link/cc-link.js';
import '../cc-loader/cc-loader.js';
import '../cc-notice/cc-notice.js';
import {
  CcMateriaTsTokenRenewalPeriodChangeEvent,
  CcMateriaTsTokenRevokeEvent,
  CcMateriaTsTokenTagsUpdateEvent,
} from './cc-materia-ts-token-list.events.js';

/** The most tags a token carries, as the API accepts. */
const MAX_TAGS = 20;
/** The longest tag, in characters, as the API accepts. */
const MAX_TAG_LENGTH = 64;

/**
 * @import { MateriaTsAdditionalTokenState, MateriaTsManagedToken, MateriaTsTokenListState, MateriaTsTokenListStateLoaded, MateriaTsTokenListStateUpdatingRenewalPeriod } from './cc-materia-ts-token-list.types.js'
 * @import { FormDataMap } from '../../lib/form/form.types.js'
 * @import { CcInputText } from '../cc-input-text/cc-input-text.js'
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
 * A component displaying the tokens of a Materia TS add-on: the read / write pair Clever Cloud manages and renews, and the additional tokens users create for uses outside of Clever Cloud.
 *
 * ## Details
 *
 * * The renewal period is how long **before they expire** the managed tokens are renewed. It is not the time between two renewals.
 * * Additional tokens are neither injected into linked applications nor renewed. Active ones are listed first, then the expired and revoked ones.
 *
 * @cssdisplay block
 */
export class CcMateriaTsTokenList extends LitElement {
  static get properties() {
    return {
      state: { type: Object, attribute: false },
      tokenCreationHref: { type: String, attribute: 'token-creation-href' },
      _editedTokenId: { type: String, state: true },
      _isDialogOpen: { type: Boolean, state: true },
      _tagsErrorMessage: { type: String, state: true },
    };
  }

  constructor() {
    super();

    /** @type {MateriaTsTokenListState} Sets the state of the managed tokens. */
    this.state = { type: 'loading' };

    /** @type {string|null} Sets the URL leading to the additional token creation screen. */
    this.tokenCreationHref = null;

    /** @type {string|null} */
    this._editedTokenId = null;

    /** @type {boolean} */
    this._isDialogOpen = false;

    /** @type {string|null} */
    this._tagsErrorMessage = null;

    /** @type {Ref<HTMLFormElement>} */
    this._formRef = createRef();

    /** @type {Ref<HTMLFormElement>} */
    this._tagsFormRef = createRef();

    /** @type {Ref<CcInputText>} */
    this._tagsInputRef = createRef();
  }

  /**
   * Active tokens first, then the expired and revoked ones, each group most recently created first.
   *
   * @param {MateriaTsAdditionalTokenState} tokenA
   * @param {MateriaTsAdditionalTokenState} tokenB
   */
  _sortTokens(tokenA, tokenB) {
    const isActiveA = tokenA.status === 'ACTIVE';
    const isActiveB = tokenB.status === 'ACTIVE';
    if (isActiveA !== isActiveB) {
      return isActiveA ? -1 : 1;
    }
    return new Date(tokenB.creationDate).getTime() - new Date(tokenA.creationDate).getTime();
  }

  /**
   * @param {MateriaTsTokenListState | undefined} state
   * @param {string} tokenId
   * @returns {MateriaTsAdditionalTokenState|undefined}
   */
  _findAdditionalToken(state, tokenId) {
    if (state?.type === 'loaded' || state?.type === 'updating-renewal-period') {
      return state.additionalTokens.find((token) => token.id === tokenId);
    }
    return undefined;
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

  /** @param {string} tokenId */
  _onTagsDialogOpen(tokenId) {
    this._tagsErrorMessage = null;
    this._editedTokenId = tokenId;
  }

  _onTagsDialogClose() {
    this._editedTokenId = null;
  }

  _onTagsSubmit() {
    const tags = this._tagsInputRef.value.tags ?? [];
    if (tags.length > MAX_TAGS) {
      this._tagsErrorMessage = i18n('cc-materia-ts-token-list.tags-dialog.error.too-many', { max: MAX_TAGS });
      return;
    }
    if (tags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
      this._tagsErrorMessage = i18n('cc-materia-ts-token-list.tags-dialog.error.too-long', { max: MAX_TAG_LENGTH });
      return;
    }
    this._tagsErrorMessage = null;
    this.dispatchEvent(new CcMateriaTsTokenTagsUpdateEvent({ tokenId: this._editedTokenId, tags }));
  }

  /** @param {string} tokenId */
  _onRevoke(tokenId) {
    this.dispatchEvent(new CcMateriaTsTokenRevokeEvent(tokenId));
  }

  /** @param {PropertyValues<CcMateriaTsTokenList>} changedProperties */
  willUpdate(changedProperties) {
    const wasUpdating = changedProperties.get('state')?.type === 'updating-renewal-period';
    const isUpdating = this.state.type === 'updating-renewal-period';
    if ((wasUpdating && !isUpdating) || this.state.type === 'loading' || this.state.type === 'error') {
      this._isDialogOpen = false;
    }

    // The tags dialog closes once the update is over, whatever its result, or when the token is gone
    if (this._editedTokenId != null && changedProperties.has('state')) {
      const previousToken = this._findAdditionalToken(changedProperties.get('state'), this._editedTokenId);
      const token = this._findAdditionalToken(this.state, this._editedTokenId);
      if (token == null || (previousToken?.type === 'updating-tags' && token.type !== 'updating-tags')) {
        this._editedTokenId = null;
      }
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
      ${this._renderAdditionalTokens()}
      ${this._isDialogOpen && this.state.type !== 'loading' ? this._renderDialog(this.state) : ''}
      ${this._renderTagsDialog()}
    `;
  }

  _renderAdditionalTokens() {
    const isLoading = this.state.type === 'loading';
    const tokens =
      this.state.type === 'loaded' || this.state.type === 'updating-renewal-period'
        ? this.state.additionalTokens.toSorted(this._sortTokens)
        : [];
    const isEmpty = !isLoading && tokens.length === 0;

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-materia-ts-token-list.additional.heading')}</div>
        ${!isLoading && !isEmpty
          ? html`
              <div slot="header-right">
                <cc-link mode="button" href=${this.tokenCreationHref}>
                  <span>${i18n('cc-materia-ts-token-list.additional.create')}</span>
                </cc-link>
              </div>
            `
          : ''}
        <div slot="content">
          <p>${i18n('cc-materia-ts-token-list.additional.description')}</p>
          ${isLoading ? html`<cc-loader></cc-loader>` : ''}
          ${isEmpty
            ? html`
                <div class="empty">
                  <p>${i18n('cc-materia-ts-token-list.additional.empty')}</p>
                  <cc-link mode="button" href=${this.tokenCreationHref}>
                    <span>${i18n('cc-materia-ts-token-list.additional.create')}</span>
                  </cc-link>
                </div>
              `
            : ''}
          ${tokens.length > 0
            ? html`<div class="token-cards">${tokens.map((token) => this._renderTokenCard(token))}</div>`
            : ''}
        </div>
      </cc-block>
    `;
  }

  /** @param {MateriaTsAdditionalTokenState} token */
  _renderTokenCard({ type, id, kind, name, description, tags, labels, status, creationDate, expirationDate, token }) {
    const isActive = status === 'ACTIVE';
    const isRevoking = type === 'revoking';
    const isUpdatingTags = type === 'updating-tags';
    const isExpiringSoon =
      isActive && isExpirationClose({ creationDate: new Date(creationDate), expirationDate: new Date(expirationDate) });
    const labelEntries = Object.entries(labels);

    return html`
      <div class="token-card ${classMap({ 'token-card--inactive': !isActive })}">
        <div class="token-card__header">
          <span class="token-card__name">${name}</span>
          ${isExpiringSoon
            ? html`<cc-badge intent="warning">${i18n('cc-materia-ts-token-list.additional.expires-soon')}</cc-badge>`
            : ''}
          ${status === 'EXPIRED'
            ? html`<cc-badge>${i18n('cc-materia-ts-token-list.additional.expired')}</cc-badge>`
            : ''}
          ${status === 'REVOKED'
            ? html`<cc-badge>${i18n('cc-materia-ts-token-list.additional.revoked')}</cc-badge>`
            : ''}
        </div>
        ${isActive
          ? html`
              <div class="token-card__actions">
                <cc-button
                  outlined
                  .icon=${iconEdit}
                  ?disabled=${isRevoking}
                  ?waiting=${isUpdatingTags}
                  a11y-name=${i18n('cc-materia-ts-token-list.additional.edit.a11y-name', { name })}
                  @cc-click=${() => this._onTagsDialogOpen(id)}
                >
                  ${i18n('cc-materia-ts-token-list.additional.edit')}
                </cc-button>
                <cc-button
                  danger
                  outlined
                  ?disabled=${isUpdatingTags}
                  ?waiting=${isRevoking}
                  a11y-name=${i18n('cc-materia-ts-token-list.additional.revoke.a11y-name', { name })}
                  @cc-click=${() => this._onRevoke(id)}
                >
                  ${i18n('cc-materia-ts-token-list.additional.revoke')}
                </cc-button>
              </div>
            `
          : ''}
        ${!isStringEmpty(description) ? html`<p class="token-card__description">${description}</p>` : ''}
        <div class="token-card__line">
          <cc-icon .icon=${iconId} a11y-name=${i18n('cc-materia-ts-token-list.additional.id.a11y-name')}></cc-icon>
          <span class="token-card__id">${id}</span>
        </div>
        ${isActive
          ? html`
              <cc-input-text
                class="token-card__token"
                label=${i18n('cc-materia-ts-token-list.additional.token', { name })}
                hidden-label
                clipboard
                secret
                readonly
                .value=${token}
              ></cc-input-text>
            `
          : ''}
        ${labelEntries.length > 0
          ? html`
              <div class="token-card__line">
                <cc-icon .icon=${iconFilter}></cc-icon>
                <span>${i18n('cc-materia-ts-token-list.additional.labels')}</span>
                <span class="token-card__chips">
                  ${labelEntries.map(
                    ([key, value]) => html`<code class="token-card__label">${`${key}=${value}`}</code>`,
                  )}
                </span>
              </div>
            `
          : ''}
        <dl class="token-card__info">
          <div class="token-card__line">
            <dt>
              <cc-icon .icon=${kind === 'READ' ? iconRead : iconWrite}></cc-icon>
              <span class="visually-hidden">${i18n('cc-materia-ts-token-list.additional.kind')}</span>
            </dt>
            <dd>
              ${kind === 'READ'
                ? i18n('cc-materia-ts-token-list.additional.kind.read')
                : i18n('cc-materia-ts-token-list.additional.kind.write')}
            </dd>
          </div>
          <div class="token-card__line">
            <dt>
              <cc-icon .icon=${iconCreation}></cc-icon>
              <span>${i18n('cc-materia-ts-token-list.additional.creation')}</span>
            </dt>
            <dd>${i18n('cc-materia-ts-token-list.additional.date', { date: creationDate })}</dd>
          </div>
          <div class="token-card__line token-card__line--strong">
            <dt>
              <cc-icon .icon=${iconExpiration}></cc-icon>
              <span>${i18n('cc-materia-ts-token-list.additional.expiration')}</span>
            </dt>
            <dd>${i18n('cc-materia-ts-token-list.additional.date', { date: expirationDate })}</dd>
          </div>
        </dl>
        ${tags.length > 0
          ? html`
              <div class="token-card__chips">
                ${tags.map((tag) => html`<code class="token-card__tag">${tag}</code>`)}
              </div>
            `
          : ''}
      </div>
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

  _renderTagsDialog() {
    const token = this._editedTokenId != null ? this._findAdditionalToken(this.state, this._editedTokenId) : null;
    if (token == null) {
      return '';
    }
    const waiting = token.type === 'updating-tags';

    return html`
      <cc-dialog
        heading=${i18n('cc-materia-ts-token-list.tags-dialog.heading', { name: token.name })}
        open
        closed-by=${waiting ? 'none' : 'any'}
        ?hidden-close-button=${waiting}
        @cc-close=${this._onTagsDialogClose}
      >
        <form ${formSubmit(this._onTagsSubmit.bind(this))} ${ref(this._tagsFormRef)}>
          <div class="dialog-form">
            <cc-input-text
              label=${i18n('cc-materia-ts-token-list.tags-dialog.input.label')}
              .tags=${token.tags}
              ?readonly=${waiting}
              .errorMessage=${this._tagsErrorMessage}
              ${ref(this._tagsInputRef)}
            >
              <p slot="help">
                ${i18n('cc-materia-ts-token-list.tags-dialog.input.help', { max: MAX_TAGS, maxLength: MAX_TAG_LENGTH })}
              </p>
            </cc-input-text>
          </div>
          <cc-dialog-confirm-actions
            submit-label=${i18n('cc-materia-ts-token-list.tags-dialog.submit')}
            ?waiting=${waiting}
            @cc-confirm=${() => this._tagsFormRef.value.requestSubmit()}
          ></cc-dialog-confirm-actions>
        </form>
      </cc-dialog>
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
      accessibilityStyles,
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
        }

        p {
          margin: 0;
        }

        .empty {
          align-items: center;
          display: grid;
          gap: var(--cc-spacing-5, 1em);
          justify-items: center;
          padding-block: var(--cc-spacing-5, 1em);
        }

        .token-cards {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
          margin-top: var(--cc-spacing-5, 1em);
        }

        .token-card {
          border: 1px solid var(--cc-color-border-neutral-weak, #e7e7e7);
          border-radius: var(--cc-border-radius-default, 0.25em);
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
          grid-template-columns: 1fr auto;
          padding: var(--cc-spacing-5, 1em);
        }

        .token-card > :not(.token-card__header, .token-card__actions) {
          grid-column: 1 / -1;
        }

        .token-card--inactive {
          background-color: var(--cc-color-bg-neutral, #f5f5f5);
          color: var(--cc-color-text-weak, #404040);
        }

        .token-card__header {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .token-card__name {
          font-weight: bold;
        }

        .token-card__actions {
          align-self: start;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .token-card__line {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .token-card__line--strong {
          font-weight: bold;
        }

        .token-card__line dt {
          align-items: center;
          display: flex;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .token-card__line dd {
          margin: 0;
        }

        .token-card__id {
          font-family: var(--cc-ff-monospace, monospace);
          overflow-wrap: anywhere;
        }

        .token-card__token {
          max-width: 30em;
        }

        .token-card__info {
          column-gap: var(--cc-spacing-7, 1.5em);
          display: flex;
          flex-wrap: wrap;
          margin: 0;
          row-gap: var(--cc-spacing-3, 0.5em);
        }

        .token-card__chips {
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .token-card__label,
        .token-card__tag {
          border-radius: var(--cc-border-radius-small, 0.15em);
          font-family: var(--cc-ff-monospace, monospace);
          font-size: 0.9em;
          padding: 0 var(--cc-spacing-2, 0.25em);
        }

        .token-card__label {
          border: 1px solid var(--cc-color-border-neutral, #aaa);
        }

        .token-card__tag {
          background-color: var(--cc-color-bg-primary-weak, #e8eef5);
          color: var(--cc-color-text-primary-strong, #002c9d);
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
