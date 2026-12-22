import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetPulsarInfoCommand } from '@clevercloud/client/cc-api-commands/pulsar/get-pulsar-info-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-pulsar-dashboard.js';

/**
 * @import { PulsarInfo as PulsarCluster } from '@clevercloud/client/cc-api-commands/pulsar/pulsar.types.js'
 * @import { CcPulsarDashboard } from './cc-pulsar-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-pulsar-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcPulsarDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, productStatus } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('credentialsState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const pulsarPromise = ccApiClient.send(new GetPulsarInfoCommand({ addonId }), { signal });

    /**
     * @param {'headerState' | 'infoState' | 'credentialsState'} stateName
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

    Promise.all([addonPromise, pulsarPromise])
      .then(([addon, pulsar]) => {
        updateComponent('infoState', {
          type: 'loaded',
          version: pulsar.cluster.version,
          creationDate: addon.createdAt,
        });
      })
      .catch(onLoadingError('infoState'));

    pulsarPromise
      .then(({ cluster, tenant, namespace, token }) => {
        updateComponent('credentialsState', {
          type: 'loaded',
          apiUrl: getApiUrl(cluster),
          cliUrl: getCliUrl(cluster),
          tenantNamespace: `${tenant}/${namespace}`,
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

/**
 * @param {PulsarCluster} cluster
 * @returns {string}
 */
function getApiUrl({ url, webTlsPort, webPort }) {
  if (webTlsPort != null) {
    return `https://${url}:${webTlsPort}`;
  }
  if (webPort != null) {
    return `http://${url}:${webPort}`;
  }
  throw new Error('Missing web TLS port and default web port');
}

/**
 * @param {PulsarCluster} cluster
 * @returns {string}
 */
function getCliUrl({ url, pulsarTlsPort, pulsarPort }) {
  if (pulsarTlsPort != null) {
    return `pulsar+ssl://${url}:${pulsarTlsPort}`;
  }
  if (pulsarPort != null) {
    return `pulsar://${url}:${pulsarPort}`;
  }
  throw new Error('Missing TLS port and default port');
}
