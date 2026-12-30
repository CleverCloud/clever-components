import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { createRef, ref } from 'lit/directives/ref.js';
import { fakeString } from '../../lib/fake-strings.js';
import { accessibilityStyles } from '../../styles/accessibility.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-badge/cc-badge.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-notice/cc-notice.js';
import { CcCommunicationsCampaignsLoadMoreEvent } from './cc-communications-campaigns.events.js';

/**
 * @import { CommunicationsCampaign, CommunicationsCampaignsState } from './cc-communications-campaigns.types.js'
 * @import { CommunicationsChannelCode } from '../cc-communications-dashboard/cc-communications-dashboard.types.js'
 * @import { Ref } from 'lit/directives/ref.js'
 * @import { PropertyValues } from 'lit'
 */

/** @type {Array<CommunicationsCampaign>} */
const SKELETON_CAMPAIGNS = Array.from({ length: 3 }, (_, index) => ({
  id: `skeleton-${index}`,
  templateKey: fakeString(20),
  category: fakeString(10),
  channels: ['email'],
  state: fakeString(6),
  createdAt: '2025-01-01T00:00:00Z',
  messages: { pending: 0, sent: 0, failed: 0 },
}));

/**
 * A component displaying the latest campaigns of a communication add-on, with their state and the number of messages sent, failed and pending.
 *
 * ## Details
 *
 * * Campaigns are listed newest first, in a table that scrolls horizontally when there is not enough room.
 * * The "show more" button is displayed as long as `hasMore` is `true`. It dispatches `cc-communications-campaigns-load-more`.
 * * The campaigns already loaded stay displayed while the next page is loading or when it failed.
 *
 * @cssdisplay block
 */
export class CcCommunicationsCampaigns extends LitElement {
  static get properties() {
    return {
      state: { type: Object },
      _announcement: { type: String, state: true },
    };
  }

  constructor() {
    super();

    /** @type {CommunicationsCampaignsState} Sets the state of the component. */
    this.state = { type: 'loading' };

    /** @type {string} */
    this._announcement = '';

    /** @type {Ref<HTMLElement>} */
    this._buttonRef = createRef();

    /** @type {boolean} */
    this._focusListAfterUpdate = false;

    /** @type {Ref<HTMLElement>} */
    this._listRef = createRef();
  }

  /**
   * @param {string} category
   * @returns {string} The category as the API names it when it is not a known one
   */
  _getCategoryLabel(category) {
    switch (category) {
      case 'service':
        return i18n('cc-communications-campaigns.category.service');
      case 'announcement':
        return i18n('cc-communications-campaigns.category.announcement');
      default:
        return category;
    }
  }

  /**
   * @param {string} state
   * @returns {string} The state as the API names it when it is not a known one
   */
  _getStateLabel(state) {
    switch (state) {
      case 'draft':
        return i18n('cc-communications-campaigns.state.draft');
      case 'sending':
        return i18n('cc-communications-campaigns.state.sending');
      case 'open':
        return i18n('cc-communications-campaigns.state.open');
      case 'closed':
        return i18n('cc-communications-campaigns.state.closed');
      case 'rejected':
        return i18n('cc-communications-campaigns.state.rejected');
      default:
        return state;
    }
  }

  /** @param {CommunicationsChannelCode} code */
  _getChannelLabel(code) {
    switch (code) {
      case 'email':
        return i18n('cc-communications-campaigns.channel.email');
      case 'webhook':
        return i18n('cc-communications-campaigns.channel.webhook');
      case 'chat':
        return i18n('cc-communications-campaigns.channel.chat');
      case 'console_notification':
        return i18n('cc-communications-campaigns.channel.console-notification');
      case 'notice':
        return i18n('cc-communications-campaigns.channel.notice');
      default:
        return code;
    }
  }

  _onLoadMore() {
    this.dispatchEvent(new CcCommunicationsCampaignsLoadMoreEvent());
  }

  /** @param {PropertyValues<CcCommunicationsCampaigns>} changedProperties */
  willUpdate(changedProperties) {
    if (!changedProperties.has('state')) {
      return;
    }
    const previousState = changedProperties.get('state');
    const wasLoadingMore = previousState?.type === 'loading-more';
    // Tell screen reader users what became of the next page: nothing else moves for them
    this._announcement = '';
    if (wasLoadingMore && this.state.type === 'loaded') {
      this._announcement = i18n('cc-communications-campaigns.loaded', { count: this.state.campaigns.length });
    }
    if (wasLoadingMore && this.state.type === 'load-more-error') {
      this._announcement = i18n('cc-communications-campaigns.load-more.error');
    }

    // The button goes away with the last page: don't let the focus fall back on the page
    const buttonHadFocus = this._buttonRef.value != null && this.shadowRoot.activeElement === this._buttonRef.value;
    this._focusListAfterUpdate = buttonHadFocus && 'hasMore' in this.state && !this.state.hasMore;
  }

  /** @param {PropertyValues<CcCommunicationsCampaigns>} changedProperties */
  updated(changedProperties) {
    super.updated(changedProperties);
    if (this._focusListAfterUpdate) {
      this._focusListAfterUpdate = false;
      this._listRef.value?.focus();
    }
  }

  render() {
    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-communications-campaigns.heading')}</div>
        <div slot="content" class="content">${this._renderContent()}</div>
      </cc-block>
    `;
  }

  _renderContent() {
    if (this.state.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-communications-campaigns.error')}></cc-notice>`;
    }

    const skeleton = this.state.type === 'loading';
    const campaigns = this.state.type === 'loading' ? SKELETON_CAMPAIGNS : this.state.campaigns;

    if (campaigns.length === 0) {
      return html`<p class="empty">${i18n('cc-communications-campaigns.empty')}</p>`;
    }

    return html`
      <div
        class="table-wrapper"
        role="region"
        tabindex="0"
        aria-label=${i18n('cc-communications-campaigns.table.a11y-name')}
        ${ref(this._listRef)}
      >
        <table>
          <caption class="visually-hidden">
            ${i18n('cc-communications-campaigns.table.caption')}
          </caption>
          <thead>
            <tr>
              <th scope="col">${i18n('cc-communications-campaigns.column.campaign')}</th>
              <th scope="col">${i18n('cc-communications-campaigns.column.state')}</th>
              <th scope="col">${i18n('cc-communications-campaigns.column.channels')}</th>
              <th scope="col">${i18n('cc-communications-campaigns.column.created')}</th>
              <th scope="col" class="number">${i18n('cc-communications-campaigns.column.sent')}</th>
              <th scope="col" class="number">${i18n('cc-communications-campaigns.column.failed')}</th>
              <th scope="col" class="number">${i18n('cc-communications-campaigns.column.pending')}</th>
            </tr>
          </thead>
          <tbody>
            ${campaigns.map((campaign) => this._renderCampaign(campaign, skeleton))}
          </tbody>
        </table>
      </div>
      <p class="visually-hidden" role="status">${this._announcement}</p>
      ${this.state.type !== 'loading' && this.state.hasMore ? this._renderLoadMore(this.state.type) : ''}
    `;
  }

  /**
   * @param {CommunicationsCampaign} campaign
   * @param {boolean} skeleton
   */
  _renderCampaign(campaign, skeleton) {
    return html`
      <tr>
        <th scope="row">
          <span class="template-key ${classMap({ skeleton })}">${campaign.templateKey}</span>
          <span class="category ${classMap({ skeleton })}">${this._getCategoryLabel(campaign.category)}</span>
        </th>
        <td>
          <cc-badge weight="outlined" ?skeleton=${skeleton}>${this._getStateLabel(campaign.state)}</cc-badge>
        </td>
        <td>
          <span class=${classMap({ skeleton })}>
            ${campaign.channels.map((code) => this._getChannelLabel(code)).join(', ')}
          </span>
        </td>
        <td>
          <span class=${classMap({ skeleton })}>
            ${i18n('cc-communications-campaigns.date', { date: campaign.createdAt })}
          </span>
        </td>
        <td class="number">
          <span class=${classMap({ skeleton })}
            >${i18n('cc-communications-campaigns.number', { value: campaign.messages.sent })}</span
          >
        </td>
        <td class="number">
          <span class=${classMap({ skeleton, failed: campaign.messages.failed > 0 })}
            >${i18n('cc-communications-campaigns.number', { value: campaign.messages.failed })}</span
          >
        </td>
        <td class="number">
          <span class=${classMap({ skeleton })}
            >${i18n('cc-communications-campaigns.number', { value: campaign.messages.pending })}</span
          >
        </td>
      </tr>
    `;
  }

  /** @param {'loaded'|'loading-more'|'load-more-error'} stateType */
  _renderLoadMore(stateType) {
    return html`
      <div class="load-more">
        ${stateType === 'load-more-error'
          ? html`<cc-notice
              intent="warning"
              message=${i18n('cc-communications-campaigns.load-more.error')}
            ></cc-notice>`
          : ''}
        <cc-button
          outlined
          primary
          ?waiting=${stateType === 'loading-more'}
          @cc-click=${this._onLoadMore}
          ${ref(this._buttonRef)}
          >${i18n('cc-communications-campaigns.load-more')}</cc-button
        >
      </div>
    `;
  }

  static get styles() {
    return [
      accessibilityStyles,
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: block;
        }

        .content {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
        }

        .empty {
          margin: 0;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .table-wrapper:focus-visible {
          outline: 2px solid var(--cc-color-border-primary-focused, #1f4a8f);
          outline-offset: 2px;
        }

        table {
          border-collapse: collapse;
          width: 100%;
        }

        th,
        td {
          border-bottom: 1px solid var(--cc-color-border-neutral-weak, #eee);
          padding: var(--cc-spacing-3, 0.5em);
          text-align: left;
          vertical-align: top;
        }

        thead th {
          color: var(--cc-color-text-weak, #50575f);
          font-size: 0.85em;
          white-space: nowrap;
        }

        tbody th {
          font-weight: normal;
        }

        th.number,
        td.number {
          font-variant-numeric: tabular-nums;
          text-align: right;
        }

        .template-key,
        .category {
          display: block;
        }

        .template-key {
          font-weight: bold;
        }

        .category {
          color: var(--cc-color-text-weak, #50575f);
          font-size: 0.85em;
        }

        .failed {
          color: var(--cc-color-text-danger, #be242d);
          font-weight: bold;
        }

        .load-more {
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
          justify-items: start;
        }

        .skeleton {
          background-color: #bbb;
          color: transparent;
        }
      `,
    ];
  }
}

window.customElements.define('cc-communications-campaigns', CcCommunicationsCampaigns);
