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
 * @import { KeycloakCredentials, KeycloakDashboardAdminState, KeycloakDashboardCredentialsState, KeycloakDashboardHeaderState, KeycloakDashboardInfoState } from './cc-keycloak-dashboard.types.js'
 * @import { AddonCredentialsState } from '../cc-addon-credentials/cc-addon-credentials.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading } from '../cc-addon-info/cc-addon-info.types.js'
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

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  version: {
    stateType: 'up-to-date',
    installed: '0.0.0',
    latest: '0.0.0',
  },
  creationDate: '2025-08-06 15:03:00',
  openGrafanaLink: 'https://example.com',
  monthlyActiveUsers: 100,
  linkedServices: [
    { type: 'app', name: 'Java', logoUrl: null, link: 'https://example.com' },
    { type: 'addon', name: 'PostgreSQL', logoUrl: null, link: 'https://example.com' },
    { type: 'addon', name: 'FS Bucket', logoUrl: null, link: 'https://example.com' },
  ],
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

  /**
   * Converts the Keycloak information to the state expected by `<cc-addon-info>`.
   *
   * @returns {AddonInfoState}
   * @private
   */
  _getInfoState() {
    if (this.infoState.type === 'error') {
      return { type: 'error' };
    }

    if (this.infoState.type === 'loading') {
      return SKELETON_INFO_STATE;
    }

    const { version, creationDate, grafanaUrl, monthlyActiveUsers, javaAppUrl, postgresqlUrl, fsBucketUrl } =
      this.infoState;

    return {
      type: 'loaded',
      version,
      creationDate,
      openGrafanaLink: grafanaUrl,
      monthlyActiveUsers,
      linkedServices: [
        { type: 'app', name: 'Java', logoUrl: getAssetUrl('/logos/java-jar.svg'), link: javaAppUrl },
        { type: 'addon', name: 'PostgreSQL', logoUrl: getAssetUrl('/logos/pgsql.svg'), link: postgresqlUrl },
        { type: 'addon', name: 'FS Bucket', logoUrl: getAssetUrl('/logos/fsbucket.svg'), link: fsBucketUrl },
      ],
    };
  }

  render() {
    const docLink = {
      text: i18n('cc-addon-info.doc-link.keycloak'),
      href: getDocUrl('/addons/keycloak'),
    };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}>
        <p slot="billing">${i18n('cc-keycloak-dashboard.billing')}</p>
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

window.customElements.define('cc-keycloak-dashboard', CcKeycloakDashboard);
