import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { iconRemixInformationFill as iconInfo } from '../../assets/cc-remix.icons.js';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { fakeString } from '../../lib/fake-strings.js';
import { isStringEmpty } from '../../lib/utils.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-clipboard/cc-clipboard.js';
import '../cc-dialog-confirm-form/cc-dialog-confirm-form.js';
import '../cc-dialog/cc-dialog.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import { CcNetworkGroupDeleteEvent } from './cc-network-group-dashboard.events.js';

const SKELETON_HEADER_STATE = {
  type: /** @type {const} */ ('loading'),
  name: fakeString(10),
  id: fakeString(10),
  providerId: 'network-group',
  providerLogoUrl: getAssetUrl('logos/network-group.svg'),
};

/** @type {NetworkGroupDashboardInfoProperties} */
const SKELETON_INFO = {
  description: fakeString(32),
  subnet: fakeString(6),
  lastIp: fakeString(6),
  numberOfMembers: 0,
  numberOfPeers: 0,
};

/**
 * @import { NetworkGroupDashboardInfoProperties, NetworkGroupDashboardState } from './cc-network-group-dashboard.types.js'
 * @import { CcAddonHeaderState } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { PropertyValues } from 'lit'
 */

/**
 * A component to display various info about a Network Group (name, subnet, last IP, number of members, number of peers...).
 * It also allows to delete the Network Group in a "Danger Zone" section.
 *
 * @cssdisplay block
 */
export class CcNetworkGroupDashboard extends LitElement {
  static get properties() {
    return {
      state: { type: Object },
      _isDeleteConfirmPending: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();

    /** @type {NetworkGroupDashboardState} Sets the danger zone state */
    this.state = { type: 'loading' };

    /** @type {boolean} Whether the delete confirmation dialog is open */
    this._isDeleteConfirmPending = false;
  }

  /**
   * Returns the header state object for <cc-addon-header>.
   *
   * @param {NetworkGroupDashboardState} state
   * @returns {CcAddonHeaderState}
   * @private
   */
  _getHeaderState(state) {
    if (state.type === 'loaded' || state.type === 'deleting') {
      return {
        type: 'loaded',
        name: state.name,
        id: state.id,
        providerId: 'network-group',
        providerLogoUrl: getAssetUrl('logos/network-group.svg'),
      };
    }
    return SKELETON_HEADER_STATE;
  }

  _onDeleteRequest() {
    this._isDeleteConfirmPending = true;
  }

  _onDeleteConfirmClose() {
    this._isDeleteConfirmPending = false;
  }

  _onDeleteConfirm() {
    if (this.state.type !== 'loaded') {
      return;
    }
    this.dispatchEvent(new CcNetworkGroupDeleteEvent(this.state.id));
  }

  /** @param {PropertyValues<CcNetworkGroupDashboard>} changedProperties */
  willUpdate(changedProperties) {
    const wasDeleting = changedProperties.get('state')?.type === 'deleting';
    const isNotDeleting = this.state.type !== 'deleting';
    if (wasDeleting && isNotDeleting) {
      // Reset the delete confirmation form when closing the dialog
      this._isDeleteConfirmPending = false;
    }
  }

  render() {
    if (this.state.type === 'error') {
      return html`
        <cc-notice intent="warning" message="${i18n('cc-network-group-dashboard.danger-zone.error')}"></cc-notice>
      `;
    }

    return html`
      <cc-addon-header .state=${this._getHeaderState(this.state)}></cc-addon-header>
      ${this._renderInfo(this.state)}
      <cc-block>
        <div class="danger-zone__heading" slot="header-title">
          ${i18n('cc-network-group-dashboard.danger-zone.heading')}
        </div>
        <div class="danger-zone__content" slot="content">
          <p class="danger-zone__content__desc">${i18n('cc-network-group-dashboard.danger-zone.desc')}</p>
          <cc-button
            class="danger-zone__content__btn"
            danger
            @cc-click="${this._onDeleteRequest}"
            ?skeleton="${this.state.type === 'loading'}"
          >
            ${i18n('cc-network-group-dashboard.danger-zone.btn')}
          </cc-button>
        </div>
      </cc-block>
      <cc-dialog
        ?open="${this._isDeleteConfirmPending}"
        heading="${i18n('cc-network-group-dashboard.danger-zone.dialog.heading')}"
        @cc-close="${this._onDeleteConfirmClose}"
      >
        <p>${i18n('cc-network-group-dashboard.danger-zone.dialog.desc')}</p>
        <cc-dialog-confirm-form
          confirm-text-to-input="${this.state.type === 'loaded' || this.state.type === 'deleting'
            ? this.state.name
            : ''}"
          confirm-input-label="${i18n('cc-network-group-dashboard.danger-zone.dialog.confirm-input-label')}"
          submit-intent="danger"
          submit-label="${i18n('cc-network-group-dashboard.danger-zone.btn')}"
          ?waiting="${this.state.type === 'deleting'}"
          @cc-confirm="${this._onDeleteConfirm}"
        ></cc-dialog-confirm-form>
      </cc-dialog>
    `;
  }

  /** @param {Exclude<NetworkGroupDashboardState, {type: 'error'}>} state */
  _renderInfo(state) {
    const skeleton = state.type === 'loading';
    const info = skeleton ? SKELETON_INFO : state;

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-addon-dashboard.info.heading')}</div>
        <cc-info-list slot="content">
          ${!isStringEmpty(info.description)
            ? html`
                <cc-info-row label=${i18n('cc-network-group-dashboard.description.heading')}>
                  <p class=${classMap({ skeleton })}>${info.description}</p>
                </cc-info-row>
              `
            : ''}
          ${info.subnet != null
            ? html`
                <cc-info-row label=${i18n('cc-network-group-dashboard.subnet.heading')}>
                  <span class=${classMap({ skeleton })}>${info.subnet}</span>
                  ${!skeleton ? html`<cc-clipboard value=${info.subnet}></cc-clipboard>` : ''}
                </cc-info-row>
              `
            : ''}
          ${info.lastIp != null
            ? html`
                <cc-info-row label=${i18n('cc-network-group-dashboard.last-ip.heading')}>
                  <span class=${classMap({ skeleton })}>${info.lastIp}</span>
                  ${!skeleton ? html`<cc-clipboard value=${info.lastIp}></cc-clipboard>` : ''}
                </cc-info-row>
              `
            : ''}
          ${info.numberOfMembers != null
            ? html`
                <cc-info-row label=${i18n('cc-network-group-dashboard.number-of-members.heading')}>
                  <span class=${classMap({ skeleton })}>${info.numberOfMembers}</span>
                </cc-info-row>
              `
            : ''}
          ${info.numberOfPeers != null
            ? html`
                <cc-info-row label=${i18n('cc-network-group-dashboard.number-of-peers.heading')}>
                  <span class=${classMap({ skeleton })}>${info.numberOfPeers}</span>
                </cc-info-row>
              `
            : ''}
        </cc-info-list>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/develop/network-groups')} .icon=${iconInfo}>
            ${i18n('cc-network-group-dashboard.doc-link.text')}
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
          container-type: inline-size;
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
        }

        .skeleton {
          background-color: #bbb;
        }

        .danger-zone__heading {
          color: var(--cc-color-text-danger, #be242d);
        }

        .danger-zone__content {
          align-items: baseline;
          column-gap: var(--cc-spacing-10, 3em);
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
        }

        .danger-zone__content__desc {
          flex: 1 1 33em;
        }

        .danger-zone__content__btn {
          flex: 0 1 fit-content;
        }

        @container (max-width: 26em) {
          .danger-zone__content__btn {
            flex-basis: 100%;
          }
        }
      `,
    ];
  }
}

customElements.define('cc-network-group-dashboard', CcNetworkGroupDashboard);
