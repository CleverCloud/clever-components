import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { formatPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { dashboardLinkStyles } from '../../styles/addon-dashboard.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-credentials/cc-addon-credentials.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-block/cc-block.js';
import '../cc-img/cc-img.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import '../cc-product-feature-list/cc-product-feature-list.js';

/**
 * @import { ElasticsearchCredentials, ElasticsearchDashboardCredentialsState, ElasticsearchDashboardHeaderState, ElasticsearchDashboardInfoState, ElasticsearchInfo } from './cc-elasticsearch-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialsState, AddonCredentialsStateLoaded } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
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

/** @type {ElasticsearchInfo} */
const SKELETON_INFO = {
  version: '0.0.0',
  creationDate: '2025-08-06 15:03:00',
  planName: 'XS',
  planFeatures: [
    { code: 'cpu', type: 'number', value: 1 },
    { code: 'memory', type: 'bytes', value: 134217728 },
    { code: 'disk-size', type: 'bytes', value: 134217728 },
  ],
  encryption: true,
  grafanaUrl: 'https://example.com',
  apmAppUrl: 'https://example.com',
  kibanaAppUrl: 'https://example.com',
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
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-credentials .state=${this._getCredentialsState()}></cc-addon-credentials>
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {ElasticsearchDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    const features = formatPlanFeatures(info.planName, info.planFeatures);
    const resources = [
      {
        href: info.apmAppUrl,
        logo: getAssetUrl('/logos/elasticsearch-apm.svg'),
        label: i18n('cc-addon-dashboard.service.name.app', { name: 'APM' }),
      },
      {
        href: info.kibanaAppUrl,
        logo: getAssetUrl('/logos/elasticsearch-kibana.svg'),
        label: i18n('cc-addon-dashboard.service.name.app', { name: 'Kibana' }),
      },
    ].filter(({ href }) => href != null);

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <cc-info-list slot="content">
          <cc-info-row label=${i18n('cc-addon-dashboard.version.heading')}>
            <p class=${classMap({ skeleton })}>${info.version}</p>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-addon-dashboard.creation-date.heading')}>
            <p class=${classMap({ skeleton })}>
              ${i18n('cc-addon-dashboard.creation-date.value', { date: info.creationDate })}
            </p>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-addon-dashboard.specification.heading')}>
            <cc-product-feature-list ?skeleton=${skeleton} .features=${features}></cc-product-feature-list>
          </cc-info-row>
          ${info.encryption != null
            ? html`
                <cc-info-row label=${i18n('cc-addon-dashboard.encryption.heading')}>
                  <p class=${classMap({ skeleton })}>
                    ${i18n('cc-addon-dashboard.type.boolean', { boolean: info.encryption })}
                  </p>
                </cc-info-row>
              `
            : ''}
          ${info.grafanaUrl != null
            ? html`
                <cc-info-row label="Grafana">
                  <cc-link href=${info.grafanaUrl} image=${getAssetUrl('/logos/grafana.svg')} ?skeleton=${skeleton}>
                    ${i18n('cc-addon-dashboard.grafana.link')}
                  </cc-link>
                </cc-info-row>
              `
            : ''}
          ${resources.length > 0
            ? html`
                <cc-info-row label=${i18n('cc-addon-dashboard.resources.heading')}>
                  <ul class="resources">
                    ${resources.map(
                      ({ href, logo, label }) => html`
                        <li>
                          <cc-img .src=${skeleton ? null : logo} ?skeleton=${skeleton}></cc-img>
                          <cc-link href=${href} ?skeleton=${skeleton}>${skeleton ? fakeString(15) : label}</cc-link>
                        </li>
                      `,
                    )}
                  </ul>
                </cc-info-row>
              `
            : ''}
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/elastic')} .icon=${iconInfo}>
            ${i18n('cc-elasticsearch-dashboard.doc-link')}
          </cc-link>
        </div>
      </cc-block>
    `;
  }

  static get styles() {
    return [
      skeletonStyles,
      dashboardLinkStyles,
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

window.customElements.define('cc-elasticsearch-dashboard', CcElasticsearchDashboard);
