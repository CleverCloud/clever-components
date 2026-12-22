import { css, html, LitElement } from 'lit';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-credentials/cc-addon-credentials.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-info/cc-addon-info.js';

/**
 * @import { OtoroshiCredentials, OtoroshiDashboardCredentialsState, OtoroshiDashboardHeaderState, OtoroshiDashboardInfoState } from './cc-otoroshi-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialNg } from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading, LinkedService } from '../cc-addon-info/cc-addon-info.types.js'
 */

const HEADER_ACTIONS = { restart: true, rebuildAndRestart: true };

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  logsUrl: fakeString(15),
  openLinks: [{ url: fakeString(15), name: fakeString(8) }],
  actions: HEADER_ACTIONS,
  productStatus: fakeString(4),
};

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  version: { stateType: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  openGrafanaLink: 'https://example.com',
  openScalabilityLink: 'https://example.com',
  linkedServices: [
    { type: 'app', name: 'Java', logoUrl: null, link: 'https://example.com' },
    { type: 'addon', name: 'Redis', logoUrl: null, link: 'https://example.com' },
  ],
};

/** @type {OtoroshiCredentials} */
const SKELETON_CREDENTIALS = {
  initialUser: fakeString(10),
  initialPassword: fakeString(10),
  apiUser: fakeString(10),
  apiSecret: fakeString(10),
  apiUrl: fakeString(10),
  swaggerUrl: fakeString(10),
  networkGroup: { status: 'disabled' },
};

/**
 * A component displaying the dashboard of an Otoroshi add-on: header, information, credentials and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcOtoroshiDashboard extends LitElement {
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

    /** @type {OtoroshiDashboardCredentialsState} Sets the state of the credentials block. */
    this.credentialsState = { type: 'loading' };

    /** @type {OtoroshiDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {OtoroshiDashboardInfoState} Sets the state of the information block. */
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

    return {
      type: this.headerState.type,
      providerId: this.headerState.providerName,
      providerLogoUrl: this.headerState.logoUrl,
      name: this.headerState.name,
      id: this.headerState.id,
      zone: this.headerState.zone,
      logsUrl: this.headerState.logsUrl,
      productStatus: this.headerState.productStatus,
      openLinks: [{ name: 'OTOROSHI', url: this.headerState.accessUrl }],
      actions: HEADER_ACTIONS,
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

    /** @type {LinkedService[]} */
    const services = [
      { type: 'app', name: 'Java', logoUrl: getAssetUrl('/logos/java-jar.svg'), link: this.infoState.javaAppUrl },
      { type: 'addon', name: 'Redis', logoUrl: getAssetUrl('/logos/redis.svg'), link: this.infoState.redisUrl },
      { type: 'addon', name: 'Cellar', logoUrl: getAssetUrl('/logos/cellar.svg'), link: this.infoState.cellarUrl },
      { type: 'addon', name: 'Pulsar', logoUrl: getAssetUrl('/logos/pulsar.svg'), link: this.infoState.pulsarUrl },
      {
        type: 'addon',
        name: 'Elasticsearch',
        logoUrl: getAssetUrl('/logos/elastic.svg'),
        link: this.infoState.elasticsearchUrl,
      },
      {
        type: 'addon',
        name: 'PostgreSQL',
        logoUrl: getAssetUrl('/logos/pgsql.svg'),
        link: this.infoState.postgresqlUrl,
      },
    ];

    return {
      type: this.infoState.type,
      version: this.infoState.version,
      creationDate: this.infoState.creationDate,
      openGrafanaLink: this.infoState.grafanaUrl,
      openScalabilityLink: this.infoState.scalabilityUrl,
      linkedServices: services.filter((service) => service.link != null),
    };
  }

  /** @returns {AddonCredentialsState} */
  _getCredentialsState() {
    if (this.credentialsState.type === 'error') {
      return { type: 'error' };
    }

    const credentials = this.credentialsState.type === 'loading' ? SKELETON_CREDENTIALS : this.credentialsState;

    /** @type {AddonCredentialNg} */
    const networkGroupCredential = { code: 'ng', kind: 'standard', value: credentials.networkGroup };
    return {
      type: this.credentialsState.type,
      tabs: {
        admin: {
          content: [
            { code: 'user', value: credentials.initialUser },
            { code: 'password', value: credentials.initialPassword },
            networkGroupCredential,
          ],
          docLink: {
            text: i18n('cc-addon-credentials.doc-link.otoroshi-ng'),
            href: getDocUrl('/addons/otoroshi/#use-otoroshi-in-a-network-group'),
          },
        },
        api: {
          content: [
            { code: 'api-client-user', value: credentials.apiUser },
            { code: 'api-client-secret', value: credentials.apiSecret },
            { code: 'api-url', value: credentials.apiUrl },
            { code: 'swagger-url', value: credentials.swaggerUrl },
            networkGroupCredential,
          ],
          docLink: {
            text: i18n('cc-addon-credentials.doc-link.otoroshi-api'),
            href: getDocUrl('/addons/otoroshi/#manage-otoroshi-from-its-api'),
          },
        },
      },
    };
  }

  render() {
    const docLink = { text: i18n('cc-addon-info.doc-link.otoroshi'), href: getDocUrl('/addons/otoroshi') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}>
        <p slot="billing">${i18n('cc-otoroshi-dashboard.billing')}</p>
      </cc-addon-info>
      <cc-addon-credentials .state=${this._getCredentialsState()}></cc-addon-credentials>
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

window.customElements.define('cc-otoroshi-dashboard', CcOtoroshiDashboard);
