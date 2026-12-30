import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import {
  iconRemixCheckboxCircleFill as iconAvailable,
  iconRemixCheckboxIndeterminateFill as iconNotUsed,
  iconRemixPauseCircleFill as iconSuspended,
  iconRemixAlertFill as iconUnavailable,
} from '../../assets/cc-remix.icons.js';
import { fakeString } from '../../lib/fake-strings.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-credentials/cc-addon-credentials.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-badge/cc-badge.js';
import '../cc-block/cc-block.js';
import '../cc-communications-campaigns/cc-communications-campaigns.js';
import '../cc-communications-usage/cc-communications-usage.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-notice/cc-notice.js';

/**
 * @import { CommunicationsChannel, CommunicationsChannelCode, CommunicationsCredentials, CommunicationsDashboardCampaignsState, CommunicationsDashboardChannelsState, CommunicationsDashboardCredentialsState, CommunicationsDashboardHeaderState, CommunicationsDashboardInfoState, CommunicationsDashboardUsageState, CommunicationsInfo } from './cc-communications-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredential } from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  productStatus: fakeString(4),
};

/** @type {CommunicationsInfo} */
const SKELETON_INFO = {
  creationDate: '2025-08-06 15:03:00',
  status: 'active',
  product: fakeString(12),
};

/** @type {CommunicationsCredentials} */
const SKELETON_CREDENTIALS = {
  resourceId: fakeString(20),
  apiUrl: fakeString(30),
  token: fakeString(10),
};

/** @type {Array<CommunicationsChannel>} */
const SKELETON_CHANNELS = ['email', 'webhook', 'chat', 'console_notification', 'notice'].map((code) => ({
  code: /** @type {CommunicationsChannelCode} */ (code),
  available: true,
  usedByProduct: true,
}));

/**
 * A component displaying the dashboard of a communication add-on: header, information, credentials, channels, quotas and usage, campaigns and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcCommunicationsDashboard extends LitElement {
  static get properties() {
    return {
      adminState: { type: Object, attribute: false },
      campaignsState: { type: Object, attribute: false },
      channelsState: { type: Object, attribute: false },
      credentialsState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
      usageState: { type: Object, attribute: false },
    };
  }

  constructor() {
    super();

    /** @type {AddonAdminState} Sets the state of the administration block. */
    this.adminState = { type: 'loading' };

    /** @type {CommunicationsDashboardCampaignsState} Sets the state of the campaigns block. */
    this.campaignsState = { type: 'loading' };

    /** @type {CommunicationsDashboardChannelsState} Sets the state of the channels block. */
    this.channelsState = { type: 'loading' };

    /** @type {CommunicationsDashboardCredentialsState} Sets the state of the credentials block. */
    this.credentialsState = { type: 'loading' };

    /** @type {CommunicationsDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {CommunicationsDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };

    /** @type {CommunicationsDashboardUsageState} Sets the state of the quotas and usage block. */
    this.usageState = { type: 'loading', period: 'day' };
  }

  /** @returns {CcAddonHeaderState} */
  _getHeaderState() {
    if (this.headerState.type === 'error') {
      return { type: 'error' };
    }
    if (this.headerState.type === 'loading') {
      return SKELETON_HEADER_STATE;
    }

    return {
      type: this.headerState.type,
      providerId: this.headerState.providerName,
      providerLogoUrl: this.headerState.logoUrl,
      name: this.headerState.name,
      id: this.headerState.id,
      zone: this.headerState.zone,
      productStatus: this.headerState.productStatus,
    };
  }

  /** @returns {AddonCredentialsState} */
  _getCredentialsState() {
    if (this.credentialsState.type === 'error') {
      return { type: 'error' };
    }

    const credentials = this.credentialsState.type === 'loading' ? SKELETON_CREDENTIALS : this.credentialsState;

    /** @type {Array<AddonCredential>} */
    const content = [
      { code: 'resource-id', value: credentials.resourceId },
      { code: 'api-url', value: credentials.apiUrl },
    ];
    // No token issued: omit the row rather than showing an empty value
    if (credentials.token != null) {
      content.push({ code: 'token', value: credentials.token });
    }

    return {
      type: this.credentialsState.type,
      tabs: { default: { content } },
    };
  }

  /** @param {CommunicationsChannelCode} code */
  _getChannelLabel(code) {
    switch (code) {
      case 'email':
        return i18n('cc-communications-dashboard.channel.email');
      case 'webhook':
        return i18n('cc-communications-dashboard.channel.webhook');
      case 'chat':
        return i18n('cc-communications-dashboard.channel.chat');
      case 'console_notification':
        return i18n('cc-communications-dashboard.channel.console-notification');
      case 'notice':
        return i18n('cc-communications-dashboard.channel.notice');
      default:
        return code;
    }
  }

  /** @param {CommunicationsChannelCode} code */
  _getChannelDescription(code) {
    switch (code) {
      case 'email':
        return i18n('cc-communications-dashboard.channel.email.description');
      case 'webhook':
        return i18n('cc-communications-dashboard.channel.webhook.description');
      case 'chat':
        return i18n('cc-communications-dashboard.channel.chat.description');
      case 'console_notification':
        return i18n('cc-communications-dashboard.channel.console-notification.description');
      case 'notice':
        return i18n('cc-communications-dashboard.channel.notice.description');
      default:
        return '';
    }
  }

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-credentials .state=${this._getCredentialsState()}></cc-addon-credentials>
      ${this._renderChannels(this.channelsState)}
      <cc-communications-usage .state=${this.usageState}></cc-communications-usage>
      <cc-communications-campaigns .state=${this.campaignsState}></cc-communications-campaigns>
      <cc-addon-admin no-danger-zone-backup-text no-danger-zone-vm-text .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {CommunicationsDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    // The status is only worth a row when something is wrong
    const suspended = info.status === 'suspended';

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <div slot="content" class="info-content">
          ${suspended
            ? html`
                <cc-notice
                  intent="warning"
                  heading=${i18n('cc-communications-dashboard.status.suspended')}
                  message=${i18n('cc-communications-dashboard.status.suspended.warning')}
                ></cc-notice>
              `
            : ''}
          <cc-info-list>
            <cc-info-row label=${i18n('cc-addon-dashboard.creation-date.heading')}>
              <p class=${classMap({ skeleton })}>
                ${i18n('cc-addon-dashboard.creation-date.value', { date: info.creationDate })}
              </p>
            </cc-info-row>
            ${suspended
              ? html`
                  <cc-info-row label=${i18n('cc-communications-dashboard.status.heading')}>
                    <cc-badge intent="warning" weight="outlined" .icon=${iconSuspended}>
                      ${i18n('cc-communications-dashboard.status.suspended')}
                    </cc-badge>
                  </cc-info-row>
                `
              : ''}
            <cc-info-row label=${i18n('cc-communications-dashboard.product.heading')}>
              <p class=${classMap({ skeleton })}>${info.product ?? i18n('cc-communications-dashboard.product.none')}</p>
            </cc-info-row>
          </cc-info-list>
        </div>
      </cc-block>
    `;
  }

  /** @param {CommunicationsDashboardChannelsState} channelsState */
  _renderChannels(channelsState) {
    if (channelsState.type === 'error') {
      return html`<cc-notice
        intent="warning"
        message=${i18n('cc-communications-dashboard.channels.error')}
      ></cc-notice>`;
    }

    const skeleton = channelsState.type === 'loading';
    const channels = skeleton ? SKELETON_CHANNELS : channelsState.channels;

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-communications-dashboard.channels.heading')}</div>
        <cc-info-list slot="content">
          ${channels.map(
            (channel) => html`
              <cc-info-row label=${this._getChannelLabel(channel.code)}>
                <div class="channel">
                  <div class="channel-status">
                    <cc-badge
                      intent=${channel.available ? 'success' : 'warning'}
                      weight="outlined"
                      .icon=${channel.available ? iconAvailable : iconUnavailable}
                      ?skeleton=${skeleton}
                    >
                      ${channel.available
                        ? i18n('cc-communications-dashboard.channel.available')
                        : i18n('cc-communications-dashboard.channel.unavailable')}
                    </cc-badge>
                    ${channel.usedByProduct != null
                      ? html`
                          <cc-badge
                            intent=${channel.usedByProduct ? 'info' : 'neutral'}
                            weight="outlined"
                            .icon=${channel.usedByProduct ? iconAvailable : iconNotUsed}
                            ?skeleton=${skeleton}
                          >
                            ${channel.usedByProduct
                              ? i18n('cc-communications-dashboard.channel.used')
                              : i18n('cc-communications-dashboard.channel.not-used')}
                          </cc-badge>
                        `
                      : ''}
                  </div>
                  <p class="channel-description">${this._getChannelDescription(channel.code)}</p>
                </div>
              </cc-info-row>
            `,
          )}
        </cc-info-list>
      </cc-block>
    `;
  }

  static get styles() {
    return [
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
          grid-template-columns: minmax(0, 1fr);
        }

        .channel {
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .channel-status {
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .channel-description {
          color: var(--cc-color-text-weak, #404040);
          margin: 0;
        }

        .info-content {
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

window.customElements.define('cc-communications-dashboard', CcCommunicationsDashboard);
