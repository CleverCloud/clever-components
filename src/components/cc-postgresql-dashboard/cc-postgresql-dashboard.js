import { css, html, LitElement } from 'lit';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { isStringEmpty } from '../../lib/utils.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-info/cc-addon-info.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';

/**
 * @import { PostgresqlDashboardHeaderState, PostgresqlDashboardInfoState } from './cc-postgresql-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  version: { stateType: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  specifications: [
    { code: 'plan', type: 'string', value: 'XS' },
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
    const docLink = { text: i18n('cc-addon-info.doc-link.postgresql'), href: getDocUrl('/addons/postgresql') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}></cc-addon-info>
      ${this._renderReplicationNotice()}
      <cc-addon-admin .state=${this.adminState}></cc-addon-admin>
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
      `,
    ];
  }
}

window.customElements.define('cc-postgresql-dashboard', CcPostgresqlDashboard);
