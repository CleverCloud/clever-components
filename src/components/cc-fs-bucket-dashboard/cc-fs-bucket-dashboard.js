import { css, html, LitElement } from 'lit';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-info/cc-addon-info.js';
import '../cc-link/cc-link.js';

/**
 * @import { FsBucketDashboardHeaderState, FsBucketDashboardInfoState } from './cc-fs-bucket-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading } from '../cc-addon-info/cc-addon-info.types.js'
 * @import { FormattedFeature } from '../common.types.js'
 */

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  creationDate: '2025-08-06 15:03:00',
  specifications: [
    { code: 'plan', type: 'string', value: 'Basic' },
    { code: 'mounts', type: 'string', value: 'Unlimited' },
  ],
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

  /** @returns {AddonInfoState} */
  _getInfoState() {
    if (this.infoState.type === 'error') {
      return { type: 'error' };
    }
    if (this.infoState.type === 'loading') {
      return SKELETON_INFO_STATE;
    }

    const { type, creationDate, planName, mounts } = this.infoState;

    /** @type {FormattedFeature[]} */
    const specifications = [{ code: 'plan', type: 'string', value: planName }];
    if (mounts != null) {
      specifications.push({ code: 'mounts', type: 'string', value: mounts });
    }

    return { type, creationDate, specifications };
  }

  render() {
    const isFtpAppBucket = this.ftpAppUrl != null;
    const docLink = { text: i18n('cc-addon-info.doc-link.fs-bucket'), href: getDocUrl('/addons/fs-bucket') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}></cc-addon-info>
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

window.customElements.define('cc-fs-bucket-dashboard', CcFsBucketDashboard);
