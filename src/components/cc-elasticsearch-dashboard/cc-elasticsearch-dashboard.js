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
 * @import { ElasticsearchCredentials, ElasticsearchDashboardCredentialsState, ElasticsearchDashboardHeaderState, ElasticsearchDashboardInfoState } from './cc-elasticsearch-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialsState, AddonCredentialsStateLoaded } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading, LinkedService } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  logsUrl: fakeString(15),
  openLinks: [
    { url: fakeString(15), name: fakeString(3) },
    { url: fakeString(15), name: fakeString(6) },
  ],
};

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  version: { stateType: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  specifications: [
    { code: 'plan', type: 'string', value: 'XS' },
    { code: 'cpu', type: 'number', value: 1 },
    { code: 'memory', type: 'bytes', value: 134217728 },
    { code: 'disk-size', type: 'bytes', value: 134217728 },
  ],
  encryption: true,
  openGrafanaLink: 'https://example.com',
  linkedServices: [
    { type: 'app', name: 'APM', logoUrl: null, link: 'https://example.com' },
    { type: 'app', name: 'Kibana', logoUrl: null, link: 'https://example.com' },
  ],
};

/** @type {ElasticsearchCredentials} */
const SKELETON_CREDENTIALS = {
  host: fakeString(35),
  user: fakeString(10),
  password: fakeString(10),
  apm: { user: fakeString(10), password: fakeString(10), token: fakeString(10) },
  kibana: { user: fakeString(10), password: fakeString(10) },
};

/**
 * A component displaying the dashboard of an Elasticsearch add-on: header, information, credentials and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcElasticsearchDashboard extends LitElement {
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

    /** @type {ElasticsearchDashboardCredentialsState} Sets the state of the credentials block. */
    this.credentialsState = { type: 'loading' };

    /** @type {ElasticsearchDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {ElasticsearchDashboardInfoState} Sets the state of the information block. */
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

    const openLinks = [
      { name: 'APM', url: this.headerState.apmUrl },
      { name: 'KIBANA', url: this.headerState.kibanaUrl },
    ];

    return {
      type: this.headerState.type,
      providerId: this.headerState.providerName,
      providerLogoUrl: this.headerState.logoUrl,
      name: this.headerState.name,
      id: this.headerState.id,
      zone: this.headerState.zone,
      logsUrl: this.headerState.logsUrl,
      productStatus: this.headerState.productStatus,
      openLinks: openLinks.filter(({ url }) => url != null),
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
      {
        type: 'app',
        name: 'APM',
        logoUrl: getAssetUrl('/logos/elasticsearch-apm.svg'),
        link: this.infoState.apmAppUrl,
      },
      {
        type: 'app',
        name: 'Kibana',
        logoUrl: getAssetUrl('/logos/elasticsearch-kibana.svg'),
        link: this.infoState.kibanaAppUrl,
      },
    ];

    return {
      type: this.infoState.type,
      version: { stateType: 'up-to-date', installed: this.infoState.version, latest: this.infoState.version },
      creationDate: this.infoState.creationDate,
      specifications: [
        { code: 'plan', type: 'string', value: this.infoState.planName },
        ...this.infoState.planFeatures,
      ],
      encryption: this.infoState.encryption,
      openGrafanaLink: this.infoState.grafanaUrl,
      linkedServices: services.filter(({ link }) => link != null),
    };
  }

  /** @returns {AddonCredentialsState} */
  _getCredentialsState() {
    if (this.credentialsState.type === 'error') {
      return { type: 'error' };
    }

    const { host, user, password, apm, kibana } =
      this.credentialsState.type === 'loading' ? SKELETON_CREDENTIALS : this.credentialsState;

    /** @type {AddonCredentialsStateLoaded['tabs']} */
    const tabs = {
      elastic: {
        content: [
          { code: 'host', value: host },
          { code: 'user', value: user },
          { code: 'password', value: password },
        ],
      },
    };

    if (apm != null) {
      tabs.apm = {
        content: [
          { code: 'user', value: apm.user },
          { code: 'password', value: apm.password },
          { code: 'token', value: apm.token },
        ],
      };
    }

    if (kibana != null) {
      tabs.kibana = {
        content: [
          { code: 'user', value: kibana.user },
          { code: 'password', value: kibana.password },
        ],
      };
    }

    return { type: this.credentialsState.type, tabs };
  }

  render() {
    const docLink = { text: i18n('cc-addon-info.doc-link.elastic'), href: getDocUrl('/addons/elastic') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}></cc-addon-info>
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

window.customElements.define('cc-elasticsearch-dashboard', CcElasticsearchDashboard);
