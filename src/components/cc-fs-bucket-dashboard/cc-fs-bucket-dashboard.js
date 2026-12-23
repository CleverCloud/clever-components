import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { formatPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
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
 * @import { FsBucketDashboardHeaderState, FsBucketDashboardInfoState, FsBucketInfo } from './cc-fs-bucket-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState } from '../cc-addon-header/cc-addon-header.types.js'
 */

/** @type {FsBucketInfo} */
const SKELETON_INFO = {
  creationDate: '2025-08-06 15:03:00',
  planName: 'Basic',
  mounts: 'Unlimited',
};

/**
 * A component displaying the dashboard of an FS Bucket add-on: header, information and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcFsBucketDashboard extends LitElement {
  static get properties() {
    return {
      adminState: { type: Object, attribute: false },
      ftpAppUrl: { type: String, attribute: 'ftp-app-url' },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
    };
  }

  constructor() {
    super();

    /** @type {AddonAdminState} Sets the state of the administration block. */
    this.adminState = { type: 'loading' };

    /** @type {string|null} Sets the URL of the PHP FTP application owning this FS Bucket. When set, the add-on cannot be deleted and a link to the application is displayed instead. */
    this.ftpAppUrl = null;

    /** @type {FsBucketDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {FsBucketDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };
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
    const isFtpAppBucket = this.ftpAppUrl != null;

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)}
      <cc-addon-admin
        no-danger-zone-backup-text
        no-danger-zone-vm-text
        ?no-delete=${isFtpAppBucket}
        .state=${this.adminState}
      >
        <p slot="danger-zone">
          ${isFtpAppBucket
            ? i18n('cc-fs-bucket-dashboard.danger-zone.ftp-app', { href: this.ftpAppUrl })
            : i18n('cc-fs-bucket-dashboard.danger-zone.git-warning')}
        </p>
      </cc-addon-admin>
    `;
  }

  /** @param {FsBucketDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;
    const features = formatPlanFeatures(info.planName);
    if (info.mounts != null) {
      features.push({ label: i18n('cc-fs-bucket-dashboard.mounts'), value: info.mounts });
    }

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <cc-info-list slot="content">
          <cc-info-row label=${i18n('cc-addon-dashboard.creation-date.heading')}>
            <p class=${classMap({ skeleton })}>
              ${i18n('cc-addon-dashboard.creation-date.value', { date: info.creationDate })}
            </p>
          </cc-info-row>
          <cc-info-row label=${i18n('cc-addon-dashboard.specification.heading')}>
            <cc-product-feature-list ?skeleton=${skeleton} .features=${features}></cc-product-feature-list>
          </cc-info-row>
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/fs-bucket')} .icon=${iconInfo}>
            ${i18n('cc-fs-bucket-dashboard.doc-link')}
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

window.customElements.define('cc-fs-bucket-dashboard', CcFsBucketDashboard);
