import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { formatPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { isStringEmpty } from '../../lib/utils.js';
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
 * @import { PostgresqlDashboardHeaderState, PostgresqlDashboardInfoState, PostgresqlInfo } from './cc-postgresql-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState } from '../cc-addon-header/cc-addon-header.types.js'
 */

/** @type {PostgresqlInfo} */
const SKELETON_INFO = {
  version: '0.0.0',
  creationDate: '2025-08-06 15:03:00',
  planName: 'XS',
  planFeatures: [
    { code: 'cpu', type: 'number', value: 1 },
    { code: 'memory', type: 'bytes', value: 5 },
    { code: 'connection-limit', type: 'number', value: 45 },
    { code: 'max-db-size', type: 'bytes', value: 5 },
  ],
  encryption: true,
};

/**
 * A component displaying the dashboard of a PostgreSQL add-on: header, information, database replication notice and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcPostgresqlDashboard extends LitElement {
  static get properties() {
    return {
      adminState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
      supportUrl: { type: String, attribute: 'support-url' },
    };
  }

  constructor() {
    super();

    /** @type {AddonAdminState} Sets the state of the administration block. */
    this.adminState = { type: 'loading' };

    /** @type {PostgresqlDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {PostgresqlDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };

    /** @type {string|null} Sets the URL used to contact the support about database replication. When not set, the contact link is hidden. */
    this.supportUrl = null;
  }

  /** @returns {CcAddonHeaderState} */
  _getHeaderState() {
    if (this.headerState.type === 'error') {
      return { type: 'error' };
    }
    if (this.headerState.type === 'loading') {
      return { type: 'loading' };
    }

    return {
      type: this.headerState.type,
      providerId: this.headerState.providerName,
      providerLogoUrl: this.headerState.logoUrl,
      name: this.headerState.name,
      id: this.headerState.id,
      zone: this.headerState.zone,
    };
  }

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)} ${this._renderReplicationNotice()}
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {PostgresqlDashboardInfoState} infoState */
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
          <cc-link href=${getDocUrl('/addons/postgresql')} .icon=${iconInfo}>
            ${i18n('cc-postgresql-dashboard.doc-link')}
          </cc-link>
        </div>
      </cc-block>
    `;
  }

  /** @private */
  _renderReplicationNotice() {
    return html`
      <cc-notice intent="info" heading="${i18n('cc-postgresql-dashboard.replication.heading')}">
        <div slot="message" class="replication">
          <p>${i18n('cc-postgresql-dashboard.replication.content')}</p>
          ${!isStringEmpty(this.supportUrl)
            ? html`
                <cc-link mode="button" href="${this.supportUrl}">
                  ${i18n('cc-postgresql-dashboard.replication.contact-support')}
                </cc-link>
              `
            : ''}
        </div>
      </cc-notice>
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

        .replication {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-5, 1em);
        }

        .replication p {
          flex: 1 1 20em;
          margin: 0;
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-postgresql-dashboard', CcPostgresqlDashboard);
