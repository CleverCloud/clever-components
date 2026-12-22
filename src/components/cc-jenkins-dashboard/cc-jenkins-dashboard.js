import { css, html, LitElement } from 'lit';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-addon-info/cc-addon-info.js';

/**
 * @import { JenkinsDashboardHeaderState, JenkinsDashboardInfoState } from './cc-jenkins-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { AddonInfoState, AddonInfoStateLoading } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  logsUrl: fakeString(15),
  openLinks: [{ url: fakeString(15), name: fakeString(7) }],
};

/** @type {AddonInfoStateLoading} */
const SKELETON_INFO_STATE = {
  type: 'loading',
  version: { stateType: 'up-to-date', installed: '0.0.0', latest: '0.0.0' },
  creationDate: '2025-08-06 15:03:00',
  specifications: [
    { code: 'plan', type: 'string', value: 'XS' },
    { code: 'cpu', type: 'number', value: 2 },
    { code: 'memory', type: 'bytes', value: 4 },
    { code: 'disk-size', type: 'bytes', value: 40 },
  ],
  encryption: true,
};

/**
 * A component displaying the dashboard of a Jenkins add-on: header, information and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcJenkinsDashboard extends LitElement {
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

    /** @type {JenkinsDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {JenkinsDashboardInfoState} Sets the state of the information block. */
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
      openLinks: [{ name: 'JENKINS', url: this.headerState.accessUrl }],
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
    const docLink = { text: i18n('cc-addon-info.doc-link.jenkins'), href: getDocUrl('/addons/jenkins') };

    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-addon-info .docLink=${docLink} .state=${this._getInfoState()}></cc-addon-info>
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

window.customElements.define('cc-jenkins-dashboard', CcJenkinsDashboard);
