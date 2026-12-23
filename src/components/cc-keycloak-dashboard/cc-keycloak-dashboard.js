import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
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
import '../cc-product-feature-value/cc-product-feature-value.js';

/**
 * @import { KeycloakCredentials, KeycloakDashboardAdminState, KeycloakDashboardCredentialsState, KeycloakDashboardHeaderState, KeycloakDashboardInfoState, KeycloakInfo } from './cc-keycloak-dashboard.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  logsUrl: fakeString(15),
  openLinks: [{ url: fakeString(15), name: fakeString(5) }],
  actions: {
    restart: true,
    rebuildAndRestart: true,
  },
  productStatus: fakeString(4),
};

/** @type {KeycloakInfo} */
const SKELETON_INFO = {
  version: {
    type: 'up-to-date',
    installed: '0.0.0',
    latest: '0.0.0',
  },
  creationDate: '2025-08-06T15:03:00Z',
  grafanaUrl: 'https://example.com',
  monthlyActiveUsers: 100,
  javaAppUrl: 'https://example.com',
  postgresqlUrl: 'https://example.com',
  fsBucketUrl: 'https://example.com',
};

/** @type {KeycloakCredentials} */
const SKELETON_CREDENTIALS = {
  initialUser: fakeString(13),
  initialPassword: fakeString(13),
  networkGroup: { status: 'disabled' },
};

/**
 * A component displaying the whole dashboard of a Keycloak add-on: header, information, credentials and administration.
 *
 * ## Details
 *
 * * Each block has its own state so that an error in one of them does not hide the others.
 * * Events dispatched by the blocks bubble through this component.
 *
 * @cssdisplay grid
 *
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcKeycloakDashboard extends LitElement {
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

    /** @type {KeycloakDashboardAdminState} Sets the state of the administration block (name, tags and deletion). */
    this.adminState = { type: 'loading' };

    /** @type {KeycloakDashboardCredentialsState} Sets the state of the credentials block. */
    this.credentialsState = { type: 'loading' };

    /** @type {KeycloakDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {KeycloakDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };
  }

  /**
   * Converts the Keycloak credentials to the state expected by `<cc-addon-credentials>`.
   *
   * @returns {AddonCredentialsState}
   * @private
   */
  _getCredentialsState() {
    if (this.credentialsState.type === 'error') {
      return { type: 'error' };
    }

    const { type, initialUser, initialPassword, networkGroup } =
      this.credentialsState.type === 'loading'
        ? { type: this.credentialsState.type, ...SKELETON_CREDENTIALS }
        : this.credentialsState;

    return {
      type,
      tabs: {
        default: {
          content: [
            { code: 'initial-user', value: initialUser },
            { code: 'initial-password', value: initialPassword },
            { code: 'ng', kind: 'multi-instances', value: networkGroup },
          ],
          docLink: {
            text: i18n('cc-addon-credentials.doc-link.keycloak'),
            href: getDocUrl('/addons/keycloak/#secured-multi-instances'),
          },
        },
      },
    };
  }

  /**
   * Converts the Keycloak header data to the state expected by `<cc-addon-header>`.
   *
   * @returns {CcAddonHeaderState}
   * @private
   */
  _getHeaderState() {
    if (this.headerState.type === 'error') {
      return { type: 'error' };
    }

    if (this.headerState.type === 'loading') {
      return SKELETON_HEADER_STATE;
    }

    const { type, id, name, providerName, logoUrl, zone, accessUrl, logsUrl, productStatus } = this.headerState;

    return {
      type,
      providerId: providerName,
      providerLogoUrl: logoUrl,
      name,
      id,
      zone,
      logsUrl,
      openLinks: [{ name: 'KEYCLOAK', url: accessUrl }],
      actions: {
        restart: true,
        rebuildAndRestart: true,
      },
      productStatus,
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

  /** @param {KeycloakDashboardInfoState} infoState */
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
        href: info.postgresqlUrl,
        logo: getAssetUrl('/logos/pgsql.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'PostgreSQL' }),
      },
      {
        href: info.fsBucketUrl,
        logo: getAssetUrl('/logos/fsbucket.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'FS Bucket' }),
      },
    ];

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
          <cc-info-row label=${i18n('cc-addon-dashboard.billing.heading')}>
            <p>${i18n('cc-keycloak-dashboard.billing')}</p>
          </cc-info-row>
          ${info.monthlyActiveUsers != null
            ? html`
                <cc-info-row label=${i18n('cc-keycloak-dashboard.monthly-active-users.heading')}>
                  <cc-product-feature-value ?skeleton=${skeleton}>
                    ${i18n('cc-addon-dashboard.type.number', { number: info.monthlyActiveUsers })}
                  </cc-product-feature-value>
                </cc-info-row>
              `
            : ''}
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
          <cc-link href=${getDocUrl('/addons/keycloak')} .icon=${iconInfo}
            >${i18n('cc-keycloak-dashboard.doc-link')}</cc-link
          >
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

window.customElements.define('cc-keycloak-dashboard', CcKeycloakDashboard);
