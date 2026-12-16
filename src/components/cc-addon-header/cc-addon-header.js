import { LitElement, css, html } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  iconCleverRunning as iconActive,
  iconCleverRestarting as iconDeploying,
  iconCleverRestartFailed as iconDeploymentFailed,
} from '../../assets/cc-clever.icons.js';
import { fakeString } from '../../lib/fake-strings.js';
import { isStringEmpty } from '../../lib/utils.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-badge/cc-badge.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-clipboard/cc-clipboard.js';
import '../cc-img/cc-img.js';
import '../cc-link/cc-link.js';
import '../cc-notice/cc-notice.js';
import '../cc-zone/cc-zone.js';
import { CcAddonRebuildEvent, CcAddonRestartEvent } from './cc-addon-header.events.js';

/** @type {{ [Property in DeploymentStatus]: IconModel }} */
const STATUS_ICON = {
  deploying: iconDeploying,
  redeploying: iconDeploying,
  updating: iconDeploying,
  reconciling: iconDeploying,
  active: iconActive,
  failed: iconDeploymentFailed,
  deleted: null,
  unknown: null,
};

/** @type {Partial<CcAddonHeaderStateLoaded>} */
const SKELETON_ADDON_INFO = {
  providerId: fakeString(15),
  providerLogoUrl: null,
  name: fakeString(15),
  id: fakeString(15),
};

/**
 * @import { CcAddonHeaderState, CcAddonHeaderStateLoaded, DeploymentStatus } from './cc-addon-header.types.js'
 * @import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js'
 * @import { IconModel } from '../common.types.js'
 * @import { ZoneState } from '../cc-zone/cc-zone.types.js'
 */

/**
 * A component to display various info about an add-on (name, plan, version...).
 *
 * @cssdisplay block
 *
 * @slot actions - Additional actions displayed after the built-in ones. Use it for actions the component does not handle itself, such as a button opening a confirmation dialog. Slotted elements are not managed by the component: set `skeleton` on them while loading, and `disabled` or `waiting` when relevant (e.g. while restarting or rebuilding).
 */
export class CcAddonHeader extends LitElement {
  static get properties() {
    return {
      state: { type: Object },
    };
  }

  constructor() {
    super();

    /** @type {CcAddonHeaderState} Sets the state of the component. */
    this.state = {
      type: 'loading',
      logsUrl: '',
      openLinks: [],
      actions: {
        restart: false,
        rebuildAndRestart: false,
      },
    };
  }

  /**
   * @param {boolean} skeleton
   * @param {Zone | null | undefined} zone
   * @returns {ZoneState | null}
   */
  _getZoneState(skeleton, zone) {
    if (zone != null) {
      return { type: 'loaded', ...zone };
    }

    if (skeleton) {
      return { type: 'loading' };
    }

    return null;
  }

  /**
   * @param {DeploymentStatus} deploymentStatus
   * @param {string} providerId
   * @returns {string}
   * @private
   */
  _getStatusMsg(deploymentStatus, providerId) {
    if (deploymentStatus === 'deploying') {
      return i18n('cc-addon-header.state-msg.deployment-is-deploying');
    }
    if (deploymentStatus === 'redeploying') {
      return i18n('cc-addon-header.state-msg.deployment-is-redeploying');
    }
    if (deploymentStatus === 'updating') {
      return i18n('cc-addon-header.state-msg.deployment-is-updating');
    }
    if (deploymentStatus === 'reconciling') {
      return i18n('cc-addon-header.state-msg.deployment-is-reconciling');
    }
    if (deploymentStatus === 'active') {
      return i18n('cc-addon-header.state-msg.deployment-is-active', { providerId });
    }
    if (deploymentStatus === 'failed') {
      return i18n('cc-addon-header.state-msg.deployment-failed');
    }
    return i18n('cc-addon-header.state-msg.unknown-state');
  }

  _onRestart() {
    this.dispatchEvent(new CcAddonRestartEvent());
  }

  _onRebuild() {
    this.dispatchEvent(new CcAddonRebuildEvent());
  }

  render() {
    if (this.state.type === 'error') {
      return html` <cc-notice slot="content" intent="warning" message=${i18n('cc-addon-header.error')}></cc-notice>`;
    }

    const skeleton = this.state.type === 'loading';
    const addonInfo =
      this.state.type === 'loaded' || this.state.type === 'restarting' || this.state.type === 'rebuilding'
        ? this.state
        : { ...SKELETON_ADDON_INFO, ...this.state };
    const zoneState = this._getZoneState(skeleton, addonInfo.zone);
    const isRestarting = this.state.type === 'restarting';
    const isRebuilding = this.state.type === 'rebuilding';
    const deploymentStatus = this.state.deploymentStatus;
    const providerId =
      this.state.type === 'loaded' || this.state.type === 'restarting' || this.state.type === 'rebuilding'
        ? this.state.providerId
        : '';

    return html`
      <cc-block>
        <div slot="content" class="main">
          <div class="addon-information">
            <cc-img
              class="logo"
              ?skeleton=${skeleton}
              src=${ifDefined(addonInfo.providerLogoUrl)}
              a11y-name=${addonInfo.providerId}
            ></cc-img>

            <div class="details">
              <div class="details__title">
                <span class="details__name ${classMap({ skeleton })}">${addonInfo.name}</span>
                ${!isStringEmpty(addonInfo.productStatus)
                  ? html` <cc-badge ?skeleton=${skeleton}>${addonInfo.productStatus}</cc-badge> `
                  : ''}
              </div>
              <div class="details__id">
                <span class="${classMap({ skeleton })}">${addonInfo.id}</span>
                ${this.state.type === 'loaded' || this.state.type === 'restarting' || this.state.type === 'rebuilding'
                  ? html` <cc-clipboard value=${addonInfo.id}></cc-clipboard> `
                  : ''}
              </div>
            </div>
          </div>

          <div class="actions">
            ${addonInfo.openLinks?.map(
              (link) => html`
                <cc-link
                  mode="button"
                  href="${link.url}"
                  a11y-desc="${i18n('cc-addon-header.action.open-addon', { linkName: link.name })}"
                  ?skeleton=${skeleton}
                >
                  ${i18n('cc-addon-header.action.open-addon', { linkName: link.name })}
                </cc-link>
              `,
            )}
            ${addonInfo.configLink != null
              ? html`
                  <cc-link
                    mode="button"
                    href="${addonInfo.configLink.href}"
                    ?skeleton=${skeleton}
                    download="${addonInfo.configLink.fileName}"
                    >${i18n('cc-addon-header.action.get-config')}
                  </cc-link>
                `
              : ''}
            ${addonInfo.actions?.restart === true
              ? html`
                  <cc-button
                    type="button"
                    ?skeleton=${skeleton}
                    ?waiting=${isRestarting}
                    ?disabled=${isRebuilding}
                    @cc-click=${this._onRestart}
                  >
                    ${i18n('cc-addon-header.action.restart')}
                  </cc-button>
                `
              : ''}
            ${addonInfo.actions?.rebuildAndRestart === true
              ? html`
                  <cc-button
                    type="button"
                    ?skeleton=${skeleton}
                    ?waiting=${isRebuilding}
                    ?disabled=${isRestarting}
                    @cc-click=${this._onRebuild}
                  >
                    ${i18n('cc-addon-header.action.restart-rebuild')}
                  </cc-button>
                `
              : ''}
            <slot name="actions"></slot>
          </div>
        </div>

        ${!isStringEmpty(deploymentStatus) || !isStringEmpty(addonInfo.logsUrl)
          ? html`
              <div slot="footer-left" class="footer messages">
                ${!isStringEmpty(deploymentStatus)
                  ? html`
                      <cc-icon
                        class="status-icon ${deploymentStatus}"
                        size="lg"
                        .icon=${STATUS_ICON[deploymentStatus]}
                        ?skeleton=${skeleton}
                      ></cc-icon>
                      <span class=${classMap({ skeleton })}> ${this._getStatusMsg(deploymentStatus, providerId)} </span>
                    `
                  : ''}
                ${!isStringEmpty(addonInfo.logsUrl)
                  ? html`
                      <cc-link
                        href=${addonInfo.logsUrl}
                        a11y-desc="${i18n('cc-addon-header.logs.link')}"
                        ?skeleton=${skeleton}
                      >
                        ${i18n('cc-addon-header.logs.link')}
                      </cc-link>
                    `
                  : ''}
              </div>
            `
          : ''}
        ${zoneState != null ? html`<cc-zone slot="footer-right" .state=${zoneState} mode="small-infra"></cc-zone>` : ''}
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
          display: block;
        }

        .main {
          display: grid;
          flex-wrap: wrap;
          gap: var(--cc-spacing-5, 1em);
          grid-auto-flow: column;
          justify-content: space-between;
          min-width: 0;
        }

        @container (max-width: 59em) {
          .main {
            grid-auto-flow: row;
          }
        }

        .addon-information {
          display: flex;
          flex: 1 1 0;
          gap: var(--cc-spacing-5, 1em);
          min-width: 0;
        }

        .logo {
          align-self: flex-start;
          background-color: var(--cc-color-bg-neutral-alt);
          border-radius: var(--cc-border-radius-small, 0.25em);
          height: 3.25em;
          overflow: hidden;
          width: 3.25em;
        }

        .details {
          display: flex;
          flex: 1;
          flex-direction: column;
          justify-content: space-around;
          min-width: 0;
        }

        .details__title {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-3, 0.5em) var(--cc-spacing-4, 0.75em);
        }

        .details__name {
          font-size: 1.1em;
          font-weight: bold;
        }

        .details__id {
          align-items: center;
          display: flex;
          gap: var(--cc-spacing-3, 0.5em);
          min-width: 0;
        }

        .details__id span {
          display: block;
          font-family: var(--cc-ff-monospace);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .actions {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-4, 0.75em);
        }

        .actions cc-link,
        .actions cc-button,
        .actions ::slotted(*) {
          flex: 1 1 auto;
        }

        @container (max-width: 59em) {
          .actions cc-link,
          .actions cc-button,
          .actions ::slotted(*) {
            flex: 0 0 auto;
          }
        }

        @container (max-width: 34em) {
          .actions {
            display: flex;
            flex: 1 1 auto;
          }

          .actions cc-link {
            width: 100%;
          }

          .actions cc-button,
          .actions ::slotted(*) {
            flex: 1 0 min(100%, 12.5em);
          }
        }

        @container (max-width: 28em) {
          .actions cc-link,
          .actions cc-button,
          .actions ::slotted(*) {
            flex: 1 0 min(100%, 12.5em);
          }
        }

        .footer {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          font-size: 0.9em;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .messages {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          font-size: 0.9em;
          font-style: italic;
          gap: var(--cc-spacing-3, 0.5em);
        }

        .messages cc-link,
        .messages cc-zone {
          font-style: normal;
        }

        .status-icon.active {
          --cc-icon-color: var(--color-legacy-green);
          --cc-icon-size: 1.25em;
        }

        .status-icon.deploying,
        .status-icon.redeploying,
        .status-icon.updating,
        .status-icon.reconciling {
          --cc-icon-size: 1.25em;
        }

        .status-icon.failed {
          --cc-icon-color: var(--color-legacy-red);
          --cc-icon-size: 1.25em;
        }

        .status-icon.unknown {
          --cc-icon-color: #ddd;
        }

        .footer__spacer {
          flex: 1 1 0;
        }

        .skeleton {
          background-color: #bbb;
          border-color: #777;
          color: transparent;
        }
      `,
    ];
  }
}
window.customElements.define('cc-addon-header', CcAddonHeader);
