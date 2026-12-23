import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import {
  iconRemixInformationFill as iconInfo,
  iconRemixSettings_3Line as iconUpdate,
} from '../../assets/cc-remix.icons.js';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { dashboardLinkStyles } from '../../styles/addon-dashboard.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-credentials/cc-addon-credentials.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-version/cc-addon-version.js';
import '../cc-block/cc-block.js';
import '../cc-img/cc-img.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';

/**
 * @import { OtoroshiCredentials, OtoroshiDashboardCredentialsState, OtoroshiDashboardHeaderState, OtoroshiDashboardInfoState, OtoroshiInfo } from './cc-otoroshi-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialNg } from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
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

/** @type {OtoroshiInfo} */
const SKELETON_INFO = {
  version: { type: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  grafanaUrl: 'https://example.com',
  scalabilityUrl: 'https://example.com',
  javaAppUrl: 'https://example.com',
  redisUrl: 'https://example.com',
  cellarUrl: null,
  pulsarUrl: null,
  elasticsearchUrl: null,
  postgresqlUrl: null,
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
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-credentials .state=${this._getCredentialsState()}></cc-addon-credentials>
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {OtoroshiDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    const resources = [
      {
        href: info.javaAppUrl,
        logo: getAssetUrl('/logos/java-jar.svg'),
        label: i18n('cc-addon-dashboard.service.name.app', { name: 'Java' }),
      },
      {
        href: info.redisUrl,
        logo: getAssetUrl('/logos/redis.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'Redis' }),
      },
      {
        href: info.cellarUrl,
        logo: getAssetUrl('/logos/cellar.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'Cellar' }),
      },
      {
        href: info.pulsarUrl,
        logo: getAssetUrl('/logos/pulsar.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'Pulsar' }),
      },
      {
        href: info.elasticsearchUrl,
        logo: getAssetUrl('/logos/elastic.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'Elasticsearch' }),
      },
      {
        href: info.postgresqlUrl,
        logo: getAssetUrl('/logos/pgsql.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'PostgreSQL' }),
      },
    ].filter(({ href }) => href != null);

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <cc-info-list slot="content">
          <cc-info-row label=${i18n('cc-addon-dashboard.version.heading')}>
            <cc-addon-version .state=${info.version} ?skeleton=${skeleton}></cc-addon-version>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-addon-dashboard.creation-date.heading')}>
            <p class=${classMap({ skeleton })}>
              ${i18n('cc-addon-dashboard.creation-date.value', { date: info.creationDate })}
            </p>
          </cc-info-row>
          ${info.grafanaUrl != null
            ? html`
                <cc-info-row label="Grafana">
                  <cc-link href=${info.grafanaUrl} image=${getAssetUrl('/logos/grafana.svg')} ?skeleton=${skeleton}>
                    ${i18n('cc-addon-dashboard.grafana.link')}
                  </cc-link>
                </cc-info-row>
              `
            : ''}
          <cc-info-row label=${i18n('cc-addon-dashboard.scalability.heading')}>
            <cc-link href=${info.scalabilityUrl} .icon=${iconUpdate} ?skeleton=${skeleton}>
              ${i18n('cc-addon-dashboard.scalability.link')}
            </cc-link>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-addon-dashboard.billing.heading')}>
            <p>${i18n('cc-otoroshi-dashboard.billing')}</p>
          </cc-info-row>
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
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/otoroshi')} .icon=${iconInfo}>
            ${i18n('cc-otoroshi-dashboard.doc-link')}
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

window.customElements.define('cc-otoroshi-dashboard', CcOtoroshiDashboard);
