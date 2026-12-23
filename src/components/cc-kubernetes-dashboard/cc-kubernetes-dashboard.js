import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-dialog-confirm-form/cc-dialog-confirm-form.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import { CcKubernetesClusterDeleteEvent } from './cc-kubernetes-dashboard.events.js';

/**
 * @import { PropertyValues } from 'lit'
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoading } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { KubernetesDashboardDangerZoneState, KubernetesDashboardHeaderState, KubernetesDashboardInfoState } from './cc-kubernetes-dashboard.types.js'
 */

/** @type {CcAddonHeaderStateLoading} */
const SKELETON_HEADER_STATE = {
  type: 'loading',
  configLink: { href: fakeString(15), fileName: fakeString(15) },
  productStatus: fakeString(4),
};

const SKELETON_INFO = { version: '0.0.0', creationDate: '2025-08-06T15:03:00Z' };

/**
 * A component displaying a Kubernetes cluster's status, kubeconfig download, information and deletion controls.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the cluster, displayed between the header and the information block.
 */
export class CcKubernetesDashboard extends LitElement {
  static get properties() {
    return {
      dangerZoneState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      infoState: { type: Object, attribute: false },
      _deleteDialogOpen: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();

    /** @type {KubernetesDashboardDangerZoneState} Sets the state of the cluster deletion controls. */
    this.dangerZoneState = { type: 'loading' };

    /** @type {KubernetesDashboardHeaderState} Sets the state of the header and kubeconfig download. */
    this.headerState = { type: 'loading' };

    /** @type {KubernetesDashboardInfoState} Sets the state of the information block. */
    this.infoState = { type: 'loading' };

    this._deleteDialogOpen = false;
  }

  /** @returns {CcAddonHeaderState} */
  _getHeaderState() {
    if (this.headerState.type === 'error') {
      return this.headerState;
    }
    if (this.headerState.type === 'loading') {
      return SKELETON_HEADER_STATE;
    }

    return {
      type: 'loaded',
      providerId: 'kubernetes',
      providerLogoUrl: getAssetUrl('/logos/kubernetes.svg'),
      name: this.headerState.name,
      id: this.headerState.id,
      zone: this.headerState.zone,
      configLink: { href: this.headerState.kubeconfigUrl, fileName: 'kubeconfig.yaml' },
      productStatus: this.headerState.productStatus,
      deploymentStatus: this.headerState.deploymentStatus,
    };
  }

  _onDeleteRequest() {
    if (this.dangerZoneState.type === 'loaded') {
      this._deleteDialogOpen = true;
    }
  }

  _onDeleteClose() {
    this._deleteDialogOpen = false;
  }

  _onDeleteConfirm() {
    if (this._deleteDialogOpen && this.dangerZoneState.type === 'loaded') {
      this.dispatchEvent(new CcKubernetesClusterDeleteEvent(this.dangerZoneState.id));
    }
  }

  /** @param {PropertyValues<CcKubernetesDashboard>} changedProperties */
  willUpdate(changedProperties) {
    if (changedProperties.has('dangerZoneState')) {
      this._deleteDialogOpen = this.dangerZoneState.type === 'deleting';
    }
  }

  render() {
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      ${this._renderInfo(this.infoState)} ${this._renderDangerZone(this.dangerZoneState)}
    `;
  }

  /** @param {KubernetesDashboardInfoState} infoState */
  _renderInfo(infoState) {
    if (infoState.type === 'error') {
      return html`<cc-notice intent="warning" message=${i18n('cc-addon-dashboard.info.error')}></cc-notice>`;
    }

    const skeleton = infoState.type === 'loading';
    const info = skeleton ? SKELETON_INFO : infoState;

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
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/kubernetes')} .icon=${iconInfo}>
            ${i18n('cc-kubernetes-dashboard.doc-link')}
          </cc-link>
        </div>
      </cc-block>
    `;
  }

  /** @param {KubernetesDashboardDangerZoneState} state */
  _renderDangerZone(state) {
    if (state.type === 'error') {
      return html`<cc-notice
        intent="warning"
        message=${i18n('cc-kubernetes-dashboard.danger-zone.error')}
      ></cc-notice>`;
    }
    if (state.type === 'deleted') {
      return '';
    }

    const skeleton = state.type === 'loading';
    const waiting = state.type === 'deleting';
    const deleteLabel = i18n('cc-kubernetes-dashboard.danger-zone.button');

    return html`
      <cc-block>
        <div class="danger-zone-heading" slot="header-title">
          ${i18n('cc-kubernetes-dashboard.danger-zone.heading')}
        </div>
        <div class="danger-zone" slot="content">
          <p>${i18n('cc-kubernetes-dashboard.danger-zone.description')}</p>
          <cc-button danger ?skeleton=${skeleton} ?waiting=${waiting} @cc-click=${this._onDeleteRequest}>
            ${deleteLabel}
          </cc-button>
        </div>
      </cc-block>
      ${this._deleteDialogOpen && !skeleton
        ? html`
            <cc-dialog
              open
              closed-by=${waiting ? 'none' : 'any'}
              ?hidden-close-button=${waiting}
              @cc-close=${this._onDeleteClose}
            >
              <span slot="heading">${i18n('cc-kubernetes-dashboard.delete.dialog.heading')}</span>
              <p>${i18n('cc-kubernetes-dashboard.delete.dialog.description')}</p>
              <cc-dialog-confirm-form
                confirm-text-to-input=${state.name}
                confirm-input-label=${i18n('cc-kubernetes-dashboard.delete.dialog.label')}
                submit-intent="danger"
                submit-label=${deleteLabel}
                ?waiting=${waiting}
                @cc-confirm=${this._onDeleteConfirm}
              ></cc-dialog-confirm-form>
            </cc-dialog>
          `
        : ''}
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

        .danger-zone-heading {
          color: var(--cc-color-text-danger, #be242d);
        }

        .danger-zone {
          align-items: baseline;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-5, 1em) 4em;
          justify-content: space-between;
        }

        .danger-zone p {
          flex: 1 1 33em;
          margin: 0;
        }

        .danger-zone cc-button {
          flex: 0 1 fit-content;
        }

        cc-dialog {
          --cc-dialog-confirm-actions-margin-top: 3.75em;
        }

        cc-dialog p {
          margin: 0;
        }

        /* stylelint-disable-next-line media-feature-range-notation */
        @media (max-width: 38em) {
          cc-dialog {
            --cc-dialog-confirm-actions-margin-top: 2em;
            --cc-dialog-padding: var(--cc-spacing-5, 1em);
          }

          cc-dialog [slot='heading'] {
            padding-inline-end: 2em;
          }
        }

        .skeleton {
          background-color: #bbb;
        }
      `,
    ];
  }
}

window.customElements.define('cc-kubernetes-dashboard', CcKubernetesDashboard);
