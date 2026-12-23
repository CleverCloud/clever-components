import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { createRef, ref } from 'lit/directives/ref.js';
import {
  iconRemixLineChartLine as iconActiveSeries,
  iconRemixSettings_3Line as iconConfigure,
  iconRemixInformationFill as iconInfo,
  iconRemixSpeedUpLine as iconPointsPerDay,
} from '../../assets/cc-remix.icons.js';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { formSubmit } from '../../lib/form/form-submit-directive.js';
import { Validation } from '../../lib/form/validation.js';
import { dashboardLinkStyles } from '../../styles/addon-dashboard.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-clipboard/cc-clipboard.js';
import '../cc-dialog-confirm-actions/cc-dialog-confirm-actions.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-input-number/cc-input-number.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import { CcMateriaTsQuotaChangeEvent } from './cc-materia-ts-dashboard.events.js';

/**
 * @import { MateriaTsDashboardEndpointsState, MateriaTsDashboardHeaderState, MateriaTsDashboardInfoState, MateriaTsEndpoint, MateriaTsInfo, MateriaTsQuota, MateriaTsQuotaName } from './cc-materia-ts-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { IconModel } from '../common.types.js'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { PropertyValues } from 'lit'
 * @import { Ref } from 'lit/directives/ref.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  productStatus: fakeString(4),
};

/** @type {MateriaTsInfo} */
const SKELETON_INFO = {
  version: '0.0.0',
  creationDate: '2025-08-06T15:03:00Z',
  grafanaUrl: 'https://example.com',
  activeSeries: { used: 0, limit: 10_000, bounds: { min: 0, max: 0 } },
  pointsPerDay: { used: 0, limit: 50_000_000, bounds: { min: 0, max: 0 } },
};

/** @type {MateriaTsEndpoint[]} */
const SKELETON_ENDPOINTS = [
  { name: 'sensision', url: fakeString(50), documentationUrl: 'https://example.com' },
  { name: 'warpscript', url: fakeString(50), documentationUrl: 'https://example.com' },
];

/** Ratio of the limit from which the usage of a quota is displayed as critical. */
const QUOTA_CRITICAL_RATIO = 0.9;

const INTEGER_VALIDATOR = {
  /** @param {number} value */
  validate(value) {
    return Number.isInteger(value) ? Validation.VALID : Validation.invalid('notInteger');
  },
};

/**
 * A component displaying the dashboard of a Materia TS add-on: header, information (including the usage of its quotas), endpoints and administration.
 *
 * ## Details
 *
 * * Each block has its own state so that an error in one of them does not hide the others.
 * * Users can change the limit of each quota from a dialog.
 *
 * @cssdisplay grid
 *
 * @slot notices - Notices about the add-on, displayed between the header and the information block.
 */
export class CcMateriaTsDashboard extends LitElement {
  static get properties() {
    return {
      adminState: { type: Object, attribute: false },
      endpointsState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
      _editedQuota: { type: String, state: true },
    };
  }

  constructor() {
    super();

    /** @type {AddonAdminState} Sets the state of the administration block (name, tags and deletion). */
    this.adminState = { type: 'loading' };

    /** @type {MateriaTsDashboardEndpointsState} Sets the state of the endpoints block. */
    this.endpointsState = { type: 'loading' };

    /** @type {MateriaTsDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {MateriaTsDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };

    /** @type {MateriaTsQuotaName|null} The quota being configured in the dialog, `null` when the dialog is closed. */
    this._editedQuota = null;

    /** @type {Ref<HTMLFormElement>} */
    this._quotaFormRef = createRef();
  }

  /**
   * Converts the Materia TS header data to the state expected by `<cc-addon-header>`.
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

    const { type, id, name, providerName, logoUrl, zone, productStatus } = this.headerState;

    return {
      type,
      providerId: providerName,
      providerLogoUrl: logoUrl,
      name,
      id,
      zone,
      productStatus,
    };
  }

  /**
   * @param {MateriaTsQuotaName} quotaName
   * @returns {string}
   * @private
   */
  _getQuotaLabel(quotaName) {
    return quotaName === 'activeSeries'
      ? i18n('cc-materia-ts-dashboard.active-series.heading')
      : i18n('cc-materia-ts-dashboard.points-per-day.heading');
  }

  /**
   * @param {MateriaTsQuotaName} quotaName
   * @returns {string}
   * @private
   */
  _getQuotaWarning(quotaName) {
    return quotaName === 'activeSeries'
      ? i18n('cc-materia-ts-dashboard.active-series.warning')
      : i18n('cc-materia-ts-dashboard.points-per-day.warning');
  }

  /**
   * @param {MateriaTsQuotaName} quotaName
   * @returns {{ icon: IconModel, description: string, details: string[] }}
   * @private
   */
  _getQuotaDialogContent(quotaName) {
    if (quotaName === 'activeSeries') {
      return {
        icon: iconActiveSeries,
        description: i18n('cc-materia-ts-dashboard.active-series.dialog.desc'),
        details: [
          i18n('cc-materia-ts-dashboard.active-series.dialog.desc.reset'),
          i18n('cc-materia-ts-dashboard.active-series.dialog.desc.refused'),
          i18n('cc-materia-ts-dashboard.active-series.dialog.desc.estimate'),
        ],
      };
    }

    return {
      icon: iconPointsPerDay,
      description: i18n('cc-materia-ts-dashboard.points-per-day.dialog.desc'),
      details: [
        i18n('cc-materia-ts-dashboard.points-per-day.dialog.desc.throttled'),
        i18n('cc-materia-ts-dashboard.points-per-day.dialog.desc.no-burst'),
      ],
    };
  }

  /** @param {MateriaTsQuotaName} quotaName */
  _onConfigure(quotaName) {
    this._editedQuota = quotaName;
  }

  _onDialogClose() {
    this._editedQuota = null;
  }

  /** @param {{ limit?: string }} formData */
  _onQuotaSubmit({ limit }) {
    this.dispatchEvent(new CcMateriaTsQuotaChangeEvent({ quota: this._editedQuota, limit: Number(limit) }));
  }

  /** @param {PropertyValues<CcMateriaTsDashboard>} changedProperties */
  willUpdate(changedProperties) {
    const wasUpdating = changedProperties.get('infoState')?.type === 'updating-quota';
    const isUpdating = this.infoState.type === 'updating-quota';
    if ((wasUpdating && !isUpdating) || this.infoState.type === 'loading' || this.infoState.type === 'error') {
      this._editedQuota = null;
    }
  }

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)} ${this._renderEndpoints(this.endpointsState)}
      <cc-addon-admin no-danger-zone-backup-text no-danger-zone-vm-text .state=${this.adminState}></cc-addon-admin>
    `;
  }

  /** @param {MateriaTsDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = infoState.type === 'loading' ? SKELETON_INFO : infoState;
    const updatingQuota = infoState.type === 'updating-quota' ? infoState.updatingQuota : null;

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <cc-info-list slot="content">
          ${info.version != null
            ? html`
                <cc-info-row label=${i18n('cc-addon-dashboard.version.heading')}>
                  <p class=${classMap({ skeleton })}>${info.version}</p>
                </cc-info-row>
              `
            : ''}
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
          ${this._renderQuota('activeSeries', info.activeSeries, skeleton, updatingQuota)}
          ${this._renderQuota('pointsPerDay', info.pointsPerDay, skeleton, updatingQuota)}
        </cc-info-list>
        ${this._renderDocLink()}
      </cc-block>
      ${this._editedQuota != null
        ? this._renderQuotaDialog(this._editedQuota, info[this._editedQuota], updatingQuota != null)
        : ''}
    `;
  }

  /**
   * @param {MateriaTsQuotaName} quotaName
   * @param {MateriaTsQuota} quota
   * @param {boolean} skeleton
   * @param {MateriaTsQuotaName|null} updatingQuota
   */
  _renderQuota(quotaName, { used, limit, bounds }, skeleton, updatingQuota) {
    const label = this._getQuotaLabel(quotaName);
    const ratio = used != null ? used / limit : null;
    const critical = !skeleton && ratio != null && ratio >= QUOTA_CRITICAL_RATIO;
    const usage =
      quotaName === 'activeSeries'
        ? i18n('cc-materia-ts-dashboard.active-series.usage', { used, limit })
        : i18n('cc-materia-ts-dashboard.points-per-day.usage', { used, limit });

    // Without a known usage, the meter is only a visual placeholder: it must not be announced as "0%".
    return html`
      <cc-info-row label=${label}>
        <div class="quota-container">
          <div class="quota-layout">
            <div class=${classMap({ quota: true, critical })}>
              <div class="quota-text">
                <span class=${classMap({ skeleton })}>${usage}</span>
                ${ratio != null
                  ? html`
                      <span class=${classMap({ skeleton })}>
                        ${i18n('cc-materia-ts-dashboard.quota.percent', { ratio })}
                      </span>
                    `
                  : ''}
              </div>
              <meter
                aria-label=${label}
                aria-hidden=${skeleton || used == null ? 'true' : 'false'}
                min="0"
                max=${limit}
                value=${used ?? 0}
              ></meter>
            </div>
            ${critical ? html`<p class="quota-warning">${this._getQuotaWarning(quotaName)}</p>` : ''}
            ${bounds != null
              ? html`
                  <cc-button
                    link
                    .icon=${iconConfigure}
                    a11y-name=${i18n('cc-materia-ts-dashboard.quota.configure.a11y-name', { quota: label })}
                    ?skeleton=${skeleton}
                    ?waiting=${updatingQuota === quotaName}
                    @cc-click=${() => this._onConfigure(quotaName)}
                  >
                    ${i18n('cc-materia-ts-dashboard.quota.configure')}
                  </cc-button>
                `
              : ''}
          </div>
        </div>
      </cc-info-row>
    `;
  }

  /**
   * @param {MateriaTsQuotaName} quotaName
   * @param {MateriaTsQuota} quota
   * @param {boolean} waiting
   */
  _renderQuotaDialog(quotaName, { limit, bounds }, waiting) {
    const label = this._getQuotaLabel(quotaName);
    const { icon, description, details } = this._getQuotaDialogContent(quotaName);

    return html`
      <cc-dialog
        heading=${label}
        .headingIcon=${icon}
        open
        closed-by=${waiting ? 'none' : 'any'}
        ?hidden-close-button=${waiting}
        @cc-close=${this._onDialogClose}
      >
        <div class="dialog-desc">
          <p>${description}</p>
          <ul>
            ${details.map((detail) => html`<li>${detail}</li>`)}
          </ul>
        </div>
        <form ${formSubmit(this._onQuotaSubmit.bind(this))} ${ref(this._quotaFormRef)}>
          <cc-input-number
            name="limit"
            label=${label}
            hidden-label
            .value=${limit}
            .min=${bounds?.min}
            .max=${bounds?.max}
            required
            .customValidator=${INTEGER_VALIDATOR}
            .customErrorMessages=${{ notInteger: i18n('cc-materia-ts-dashboard.quota.dialog.error.not-integer') }}
            ?readonly=${waiting}
          >
            ${bounds != null
              ? html`<p slot="help">${i18n('cc-materia-ts-dashboard.quota.dialog.help', bounds)}</p>`
              : ''}
          </cc-input-number>
          <cc-dialog-confirm-actions
            submit-label=${i18n('cc-materia-ts-dashboard.quota.dialog.submit')}
            ?waiting=${waiting}
            @cc-confirm=${() => this._quotaFormRef.value.requestSubmit()}
          ></cc-dialog-confirm-actions>
        </form>
      </cc-dialog>
    `;
  }

  /** @param {MateriaTsDashboardEndpointsState} endpointsState */
  _renderEndpoints(endpointsState) {
    if (endpointsState.type === 'error') {
      return html`
        <cc-notice intent="warning" message=${i18n('cc-materia-ts-dashboard.endpoints.error')}></cc-notice>
      `;
    }

    const skeleton = endpointsState.type === 'loading';
    const endpoints = endpointsState.type === 'loading' ? SKELETON_ENDPOINTS : endpointsState.endpoints;

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-materia-ts-dashboard.endpoints.heading')}</div>
        <cc-info-list slot="content">
          ${endpoints.map((endpoint) => this._renderEndpoint(endpoint, skeleton))}
        </cc-info-list>
        ${this._renderDocLink()}
      </cc-block>
    `;
  }

  /**
   * @param {MateriaTsEndpoint} endpoint
   * @param {boolean} skeleton
   */
  _renderEndpoint({ name, url, documentationUrl }, skeleton) {
    return html`
      <cc-info-row label=${name}>
        <div class="endpoint">
          <span><span class=${classMap({ skeleton })}>${url}</span></span>
          <cc-clipboard value=${url} ?skeleton=${skeleton}></cc-clipboard>
          <cc-link
            href=${documentationUrl}
            a11y-desc=${i18n('cc-materia-ts-dashboard.endpoints.doc-link.a11y-desc', { endpoint: name })}
            ?skeleton=${skeleton}
          >
            ${i18n('cc-materia-ts-dashboard.endpoints.doc-link')}
          </cc-link>
        </div>
      </cc-info-row>
    `;
  }

  _renderDocLink() {
    return html`
      <div slot="footer-right">
        <cc-link href=${getDocUrl('/addons/materia-ts')} .icon=${iconInfo}>
          ${i18n('cc-materia-ts-dashboard.doc-link')}
        </cc-link>
      </div>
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

        .quota-container {
          container-type: inline-size;
          flex: 1 1 100%;
          min-width: 0;
        }

        .quota-layout {
          align-items: center;
          display: grid;
          gap: var(--cc-spacing-3, 0.5em) var(--cc-spacing-5, 1em);
          grid-template-columns: minmax(0, 21em) auto;
          justify-content: start;
        }

        .quota {
          display: grid;
          gap: var(--cc-spacing-2, 0.35em);
        }

        .quota-layout cc-button {
          grid-column: 2;
          grid-row: 1;
          justify-self: start;
        }

        /* When the button does not fit beside the meter, it goes below the warning. */
        @container (max-width: 30em) {
          .quota-layout {
            grid-template-columns: minmax(0, 21em);
          }

          .quota-layout cc-button {
            grid-column: auto;
            grid-row: auto;
          }
        }

        .quota-text {
          display: flex;
          gap: var(--cc-spacing-5, 1em);
          justify-content: space-between;
        }

        meter {
          appearance: none;
          background: var(--cc-color-bg-neutral-active, #d9d9d9);
          border: none;
          border-radius: var(--cc-border-radius-small, 0.25em);
          display: block;
          height: 0.4em;
          overflow: hidden;
          width: 100%;
        }

        /* Browser-specific selectors cannot be grouped: an unknown one invalidates the whole rule. */
        meter::-webkit-meter-inner-element {
          display: block;
          height: 100%;
        }

        meter::-webkit-meter-bar {
          background: var(--cc-color-bg-neutral-active, #d9d9d9);
          border: none;
          border-radius: 0;
          height: 100%;
          position: static; /* Chromium uses an absolute position by default, which shifts the bar upwards. */
        }

        meter::-webkit-meter-optimum-value {
          background: var(--cc-color-bg-primary, #3569aa);
          border-radius: var(--cc-border-radius-small, 0.25em);
        }

        meter::-moz-meter-bar {
          appearance: none;
          background: var(--cc-color-bg-primary, #3569aa);
          border-radius: var(--cc-border-radius-small, 0.25em);
        }

        .critical meter::-webkit-meter-optimum-value {
          background: var(--cc-color-bg-danger, #be242d);
        }

        .critical meter::-moz-meter-bar {
          background: var(--cc-color-bg-danger, #be242d);
        }

        .quota-warning {
          color: var(--cc-color-text-danger, #be242d);
          grid-column: 1 / -1;
          margin: 0;
        }

        /* The last two columns have the same width in every row, so they are aligned whatever the length of the URLs. */
        .endpoint {
          align-items: center;
          display: grid;
          flex: 0 1 52em;
          gap: var(--cc-spacing-3, 0.5em) var(--cc-spacing-5, 1em);
          grid-template-columns: minmax(0, 1fr) auto auto;
        }

        @container (max-width: 32em) {
          .endpoint {
            grid-template-columns: minmax(0, 1fr) auto;
          }

          .endpoint cc-link {
            grid-column: 1 / -1;
          }
        }

        .dialog-desc {
          line-height: 1.4;
        }

        .dialog-desc p,
        .dialog-desc ul {
          margin: 0;
        }

        .dialog-desc ul {
          padding-inline-start: var(--cc-spacing-6, 1.25em);
        }

        cc-input-number {
          width: min(25em, 100%);
        }

        [slot='help'] {
          margin: 0;
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-materia-ts-dashboard', CcMateriaTsDashboard);
