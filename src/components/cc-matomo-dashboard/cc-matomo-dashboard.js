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
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-version/cc-addon-version.js';
import '../cc-block/cc-block.js';
import '../cc-img/cc-img.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';

/**
 * @import { MatomoDashboardHeaderState, MatomoDashboardInfoState, MatomoInfo } from './cc-matomo-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 */

const HEADER_ACTIONS = { restart: true, rebuildAndRestart: true };

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  logsUrl: fakeString(15),
  openLinks: [{ url: fakeString(15), name: fakeString(8) }],
  actions: HEADER_ACTIONS,
};

/** @type {MatomoInfo} */
const SKELETON_INFO = {
  version: { type: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  grafanaUrl: 'https://example.com',
  scalabilityUrl: '/placeholder',
  phpAppUrl: 'https://example.com',
  mysqlUrl: 'https://example.com',
  redisUrl: null,
  materiaKvUrl: null,
};

/**
 * A component displaying the dashboard of a Matomo add-on: header, information and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcMatomoDashboard extends LitElement {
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

    /** @type {MatomoDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {MatomoDashboardInfoState} Sets the state of the information block. */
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
      openLinks: [{ name: 'MATOMO', url: this.headerState.accessUrl }],
      actions: HEADER_ACTIONS,
    };
  }

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {MatomoDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    const resources = [
      {
        href: info.phpAppUrl,
        logo: getAssetUrl('/logos/php.svg'),
        label: i18n('cc-addon-dashboard.service.name.app', { name: 'PHP' }),
      },
      {
        href: info.mysqlUrl,
        logo: getAssetUrl('/logos/mysql.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'MySQL' }),
      },
      {
        href: info.redisUrl,
        logo: getAssetUrl('/logos/redis.svg'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'Redis' }),
      },
      {
        href: info.materiaKvUrl,
        logo: getAssetUrl('/logos/materia-db-kv.png'),
        label: i18n('cc-addon-dashboard.service.name.addon', { name: 'Materia KV' }),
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
            <p>${i18n('cc-matomo-dashboard.billing')}</p>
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
          <cc-link href=${getDocUrl('/addons/matomo')} .icon=${iconInfo}>
            ${i18n('cc-matomo-dashboard.doc-link')}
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

window.customElements.define('cc-matomo-dashboard', CcMatomoDashboard);
