import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { formatPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-block/cc-block.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import '../cc-product-feature-list/cc-product-feature-list.js';

/**
 * @import { RedisDashboardHeaderState, RedisDashboardInfoState, RedisInfo } from './cc-redis-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  openLinks: [{ url: fakeString(15), name: fakeString(11) }],
};

/** @type {RedisInfo} */
const SKELETON_INFO = {
  version: '0.0.0',
  creationDate: '2025-08-06 15:03:00',
  planName: 'S',
  planFeatures: [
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

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {RedisDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    const features = formatPlanFeatures(info.planName, info.planFeatures);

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
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/redis')} .icon=${iconInfo}>
            ${i18n('cc-redis-dashboard.doc-link')}
          </cc-link>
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

window.customElements.define('cc-redis-dashboard', CcRedisDashboard);
