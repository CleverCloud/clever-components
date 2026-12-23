import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-credentials/cc-addon-credentials.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-block/cc-block.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import '../cc-product-feature-list/cc-product-feature-list.js';

/**
 * @import { CellarCredentials, CellarDashboardCredentialsState, CellarDashboardHeaderState, CellarDashboardInfoState, CellarInfo } from './cc-cellar-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  openLinks: [{ url: fakeString(15), name: fakeString(15) }],
};

/** @type {CellarInfo} */
const SKELETON_INFO = {
  creationDate: '2025-08-06T15:03:00Z',
  bucketCount: 1,
  objectCount: 100,
  inboundTraffic: 134217728,
  outboundTraffic: 134217728,
  usedSpace: 134217728,
};

/** @type {CellarCredentials} */
const SKELETON_CREDENTIALS = {
  host: fakeString(35),
  keyId: fakeString(20),
  keySecret: fakeString(20),
  configFileUrl: fakeString(15),
};

/**
 * A component displaying the dashboard of a Cellar add-on: header, information, credentials and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcCellarDashboard extends LitElement {
  static get properties() {
    return {
      adminState: { type: Object, attribute: false },
      credentialsState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
    };
  }

  constructor() {
    super();

    /** @type {AddonAdminState} Sets the state of the administration block. */
    this.adminState = { type: 'loading' };

    /** @type {CellarDashboardCredentialsState} Sets the state of the credentials block. */
    this.credentialsState = { type: 'loading' };

    /** @type {CellarDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {CellarDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };
  }

  /** @returns {CcAddonHeaderState} */
  _getHeaderState() {
    if (this.headerState.type === 'error') {
      return { type: 'error' };
    }
    if (this.headerState.type === 'loading') {
      return SKELETON_HEADER_STATE;
    }

    const { explorerUrl } = this.headerState;

    return {
      type: this.headerState.type,
      providerId: this.headerState.providerName,
      providerLogoUrl: this.headerState.logoUrl,
      name: this.headerState.name,
      id: this.headerState.id,
      zone: this.headerState.zone,
      openLinks: explorerUrl == null ? [] : [{ name: 'CELLAR EXPLORER', url: explorerUrl }],
    };
  }

  /** @returns {AddonCredentialsState} */
  _getCredentialsState() {
    if (this.credentialsState.type === 'error') {
      return { type: 'error' };
    }

    const credentials = this.credentialsState.type === 'loading' ? SKELETON_CREDENTIALS : this.credentialsState;

    return {
      type: this.credentialsState.type === 'renewing' ? 'waiting' : this.credentialsState.type,
      tabs: {
        default: {
          content: [
            { code: 'host', value: credentials.host },
            { code: 'key-id', value: credentials.keyId },
            { code: 'key-secret', value: credentials.keySecret },
            { code: 'download-file', value: credentials.configFileUrl },
          ],
        },
      },
    };
  }

  /** @param {CellarInfo} info */
  _getFeatures(info) {
    return {
      content: [
        {
          label: i18n('cc-cellar-dashboard.content.buckets'),
          value: i18n('cc-addon-dashboard.type.number', { number: info.bucketCount }),
        },
        {
          label: i18n('cc-cellar-dashboard.content.objects'),
          value: i18n('cc-addon-dashboard.type.number', { number: info.objectCount }),
        },
      ],
      traffic: [
        {
          label: i18n('cc-cellar-dashboard.traffic.inbound'),
          value: i18n('cc-cellar-dashboard.bytes', { bytes: info.inboundTraffic }),
        },
        {
          label: i18n('cc-cellar-dashboard.traffic.outbound'),
          value: i18n('cc-cellar-dashboard.bytes', { bytes: info.outboundTraffic }),
        },
      ],
      storage: [
        {
          label: i18n('cc-cellar-dashboard.storage.size'),
          value: i18n('cc-cellar-dashboard.bytes', { bytes: info.usedSpace }),
        },
      ],
    };
  }

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-credentials .state=${this._getCredentialsState()}></cc-addon-credentials>
      <cc-addon-admin no-danger-zone-backup-text no-danger-zone-vm-text .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {CellarDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    const features = this._getFeatures(info);

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <cc-info-list slot="content">
          <cc-info-row label=${i18n('cc-addon-dashboard.creation-date.heading')}>
            <p class=${classMap({ skeleton })}>
              ${i18n('cc-addon-dashboard.creation-date.value', { date: info.creationDate })}
            </p>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-cellar-dashboard.content.heading')}>
            <cc-product-feature-list ?skeleton=${skeleton} .features=${features.content}></cc-product-feature-list>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-cellar-dashboard.traffic.heading')}>
            <cc-product-feature-list ?skeleton=${skeleton} .features=${features.traffic}></cc-product-feature-list>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-cellar-dashboard.storage.heading')}>
            <cc-product-feature-list ?skeleton=${skeleton} .features=${features.storage}></cc-product-feature-list>
          </cc-info-row>
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/cellar')} .icon=${iconInfo}
            >${i18n('cc-cellar-dashboard.doc-link')}</cc-link
          >
        </div>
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

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-cellar-dashboard', CcCellarDashboard);
