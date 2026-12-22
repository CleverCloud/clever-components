import { css, html, LitElement } from 'lit';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-credentials/cc-addon-credentials.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-info/cc-addon-info.js';

/**
 * @import { CellarCredentials, CellarDashboardCredentialsState, CellarDashboardHeaderState, CellarDashboardInfoState } from './cc-cellar-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  openLinks: [{ url: fakeString(15), name: fakeString(15) }],
};

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  creationDate: '2025-08-06 15:03:00',
  totalContent: { buckets: 1, objects: 100 },
  traffic: { inbound: 134217728, outbound: 134217728 },
  usedSpaces: { size: 134217728 },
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

  /** @returns {AddonInfoState} */
  _getInfoState() {
    if (this.infoState.type === 'error') {
      return { type: 'error' };
    }
    if (this.infoState.type === 'loading') {
      return SKELETON_INFO_STATE;
    }

    return {
      type: this.infoState.type,
      creationDate: this.infoState.creationDate,
      totalContent: { buckets: this.infoState.bucketCount, objects: this.infoState.objectCount },
      traffic: { inbound: this.infoState.inboundTraffic, outbound: this.infoState.outboundTraffic },
      usedSpaces: { size: this.infoState.usedSpace },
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

  render() {
    const docLink = { text: i18n('cc-addon-info.doc-link.cellar'), href: getDocUrl('/addons/cellar') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}></cc-addon-info>
      <cc-addon-credentials .state=${this._getCredentialsState()}></cc-addon-credentials>
      <cc-addon-admin no-danger-zone-backup-text no-danger-zone-vm-text .state=${this.adminState}></cc-addon-admin>
    `;
  }

  static get styles() {
    return [
      // language=CSS
      css`
        :host {
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
          grid-template-columns: minmax(0, 1fr);
        }
      `,
    ];
  }
}

window.customElements.define('cc-cellar-dashboard', CcCellarDashboard);
