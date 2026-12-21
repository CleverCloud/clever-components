import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetConfigProviderCommand } from '@clevercloud/client/cc-api-commands/config-provider/get-config-provider-command.js';
import { UpdateConfigProviderCommand } from '@clevercloud/client/cc-api-commands/config-provider/update-config-provider-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-config-provider-dashboard.js';

/**
 * @import { CcConfigProviderDashboard } from './cc-config-provider-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-config-provider-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
  },
  /** @param {OnContextUpdateArgs<CcConfigProviderDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('envVarFormState', { type: 'loading' });
    updateComponent('addonName', '?');
    updateComponent('resourceId', addonId);

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const variablesPromise = ccApiClient.send(new GetConfigProviderCommand({ addonId }), { signal });

    /**
     * @param {'headerState' | 'envVarFormState'} stateName
     * @returns {(error: unknown) => void}
     */
    function onLoadingError(stateName) {
      return (error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent(stateName, { type: 'error' });
        });
    }

    Promise.all([addonPromise, zonePromise])
      .then(([addon, zone]) => {
        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
        });
      })
      .catch(onLoadingError('headerState'));

    addonPromise
      .then((addon) => {
        updateComponent('addonName', newName ?? addon.name);
      })
      // The error is already handled by every block relying on the add-on
      .catch(() => {});

    Promise.all([addonPromise, variablesPromise])
      .then(([, variables]) => {
        updateComponent('envVarFormState', { type: 'loaded', validationMode: 'simple', variables });
      })
      .catch(onLoadingError('envVarFormState'));

    onEvent('cc-env-var-form-submit', (variables) => {
      updateComponent('envVarFormState', (state) => {
        state.type = 'saving';
      });

      ccApiClient
        .send(new UpdateConfigProviderCommand({ addonId, environment: variables }))
        .then(() => {
          updateComponent('envVarFormState', (state) => {
            Object.assign(state, { type: 'loaded', variables });
          });
          notifySuccess(i18n('cc-env-var-form.update.success'));
        })
        .catch((error) => {
          console.error(error);
          updateComponent('envVarFormState', (state) => {
            state.type = 'loaded';
          });
          notifyError(i18n('cc-env-var-form.update.error'));
        });
    });

    setupAddonAdmin({
      component,
      onEvent,
      updateAdminState: (state) => updateComponent('adminState', state),
      ccApiClient,
      ownerId,
      addonId,
      addonPromise,
      signal,
      onNameChanged(name) {
        newName = name;
        updateComponent('addonName', name);
        updateComponent('headerState', (state) => {
          if (state.type === 'loaded') {
            state.name = name;
          }
        });
      },
    });
  },
});
