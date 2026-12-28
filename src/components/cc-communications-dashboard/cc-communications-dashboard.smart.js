import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetEnvironmentCommand } from '@clevercloud/client/cc-api-commands/environment/get-environment-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import { GetCommunicationCommand } from './cc-communications-dashboard.commands.js';
import './cc-communications-dashboard.js';

/**
 * @import { CcCommunicationsDashboard } from './cc-communications-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

const TOKEN_ENV_VAR_NAME = 'COMMUNICATION_TOKEN';

defineSmartComponent({
  selector: 'cc-communications-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcCommunicationsDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, productStatus } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('credentialsState', { type: 'loading' });
    updateComponent('channelsState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    // The id of the communication resource is the `realId` of the add-on
    const communicationPromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetCommunicationCommand({ ownerId, communicationId: addon.realId }), { signal }),
    );
    // The token is not part of the communication response: it is read from the environment variables of the add-on
    const tokenPromise = communicationPromise.then(async ({ tokenIssued }) => {
      if (!tokenIssued) {
        return null;
      }
      const { environment } = await ccApiClient.send(new GetEnvironmentCommand({ ownerId, addonId }), { signal });
      return environment.find(({ name }) => name === TOKEN_ENV_VAR_NAME)?.value ?? null;
    });

    /**
     * @param {'headerState' | 'infoState' | 'credentialsState' | 'channelsState'} stateName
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
          productStatus,
        });
      })
      .catch(onLoadingError('headerState'));

    communicationPromise
      .then((communication) => {
        updateComponent('infoState', {
          type: 'loaded',
          creationDate: communication.createdAt,
          status: communication.status === 'SUSPENDED' ? 'suspended' : 'active',
          product: communication.productName ?? communication.product,
        });
        updateComponent('channelsState', {
          type: 'loaded',
          channels: communication.channels.map(({ channel, available, usedByProduct }) => ({
            code: channel,
            available,
            usedByProduct,
          })),
        });
      })
      .catch((error) => {
        onLoadingError('infoState')(error);
        onLoadingError('channelsState')(error);
      });

    Promise.all([communicationPromise, tokenPromise])
      .then(([communication, token]) => {
        updateComponent('credentialsState', {
          type: 'loaded',
          resourceId: communication.id,
          apiUrl: communication.apiUrl,
          token,
        });
      })
      .catch(onLoadingError('credentialsState'));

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
        updateComponent('headerState', (state) => {
          if (state.type === 'loaded') {
            state.name = name;
          }
        });
      },
    });
  },
});
