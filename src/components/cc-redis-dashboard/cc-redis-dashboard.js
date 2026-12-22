import { css, html, LitElement } from 'lit';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-info/cc-addon-info.js';

/**
 * @import { RedisDashboardHeaderState, RedisDashboardInfoState } from './cc-redis-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  openLinks: [{ url: fakeString(15), name: fakeString(11) }],
};

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  version: { stateType: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  specifications: [
    { code: 'plan', type: 'string', value: 'S' },
    { code: 'cpu', type: 'number', value: 1 },
    { code: 'max-db-size', type: 'bytes', value: 134217728 },
    { code: 'connection-limit', type: 'number', value: 100 },
    { code: 'databases', type: 'number', value: 1 },
  ],
  encryption: true,
};

/**
 * A component displaying the dashboard of a Redis add-on: header, information and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcRedisDashboard extends LitElement {
  static get properties() {
    return {
      adminState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
    };
  }

  constructor() {
    super();

    /** @type {AddonAdminState} Sets the state of the administration block. */
    this.adminState = { type: 'loading' };

    /** @type {RedisDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {RedisDashboardInfoState} Sets the state of the information block. */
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
      openLinks: explorerUrl == null ? [] : [{ name: 'KV EXPLORER', url: explorerUrl }],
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
      version: { stateType: 'up-to-date', installed: this.infoState.version, latest: this.infoState.version },
      creationDate: this.infoState.creationDate,
      specifications: [
        { code: 'plan', type: 'string', value: this.infoState.planName },
        ...this.infoState.planFeatures,
      ],
      encryption: this.infoState.encryption,
    };
  }

  render() {
    const docLink = { text: i18n('cc-addon-info.doc-link.redis'), href: getDocUrl('/addons/redis') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}></cc-addon-info>
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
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

window.customElements.define('cc-redis-dashboard', CcRedisDashboard);
