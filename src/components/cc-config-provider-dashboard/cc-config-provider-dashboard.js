import { css, html, LitElement } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';
import '../cc-addon-admin/cc-addon-admin.js';
import '../cc-addon-header/cc-addon-header.js';
import '../cc-env-var-form/cc-env-var-form.js';

/**
 * @import { ConfigProviderDashboardHeaderState } from './cc-config-provider-dashboard.types.js'
 * @import { AddonAdminState } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { CcAddonHeaderState } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { CcEnvVarForm } from '../cc-env-var-form/cc-env-var-form.js'
 * @import { EnvVarFormState } from '../cc-env-var-form/cc-env-var-form.types.js'
 * @import { Ref } from 'lit/directives/ref.js'
 */

/**
 * A component displaying the dashboard of a Configuration provider add-on: header, environment variables form and administration.
 *
 * @cssdisplay grid
 * @slot notices - Notices about the add-on, displayed between the header and the environment variables form.
 */
export class CcConfigProviderDashboard extends LitElement {
  static get properties() {
    return {
      addonName: { type: String, attribute: 'addon-name' },
      adminState: { type: Object, attribute: false },
      envVarFormState: { type: Object, attribute: false },
      headerState: { type: Object, attribute: false },
      resourceId: { type: String, attribute: 'resource-id' },
    };
  }

  constructor() {
    super();

    /** @type {string} Sets the add-on name displayed in the description of the environment variables form. */
    this.addonName = '?';

    /** @type {AddonAdminState} Sets the state of the administration block. */
    this.adminState = { type: 'loading' };

    /** @type {EnvVarFormState} Sets the state of the environment variables form. */
    this.envVarFormState = { type: 'loading' };

    /** @type {ConfigProviderDashboardHeaderState} Sets the state of the header block. */
    this.headerState = { type: 'loading' };

    /** @type {string} Sets the add-on ID displayed in the CLI documentation of the environment variables form. */
    this.resourceId = '<RESOURCE_ID>';

    /** @type {Ref<CcEnvVarForm>} */
    this._envVarFormRef = createRef();
  }

  /**
   * Whether the environment variables form has unsaved variables.
   *
   * @return {boolean} True if there are unsaved changes, false otherwise.
   */
  get hasUnsavedModifications() {
    return this._envVarFormRef.value?.hasUnsavedModifications ?? false;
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
    // The form drops unsaved variables whenever it receives a new state object: always pass `envVarFormState` as is.
    return html`
      <cc-addon-header .state=${this._getHeaderState()}></cc-addon-header>
      <slot name="notices"></slot>
      <cc-env-var-form
        ${ref(this._envVarFormRef)}
        context="config-provider"
        addon-name=${this.addonName}
        resource-id=${this.resourceId}
        .state=${this.envVarFormState}
      ></cc-env-var-form>
      <cc-addon-admin no-danger-zone-backup-text no-danger-zone-vm-text .state=${this.adminState}></cc-addon-admin>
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

window.customElements.define('cc-config-provider-dashboard', CcConfigProviderDashboard);
