import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetCellarCredentialsCommand } from '@clevercloud/client/cc-api-commands/cellar/get-cellar-credentials-command.js';
import { GetCellarCredentialsPresignedUrlCommand } from '@clevercloud/client/cc-api-commands/cellar/get-cellar-credentials-presigned-url-command.js';
import { GetCellarInfoCommand } from '@clevercloud/client/cc-api-commands/cellar/get-cellar-info-command.js';
import { RenewCellarCredentialsCommand } from '@clevercloud/client/cc-api-commands/cellar/renew-cellar-credentials-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { notify, notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-cellar-dashboard.js';

/**
 * @import { CcCellarDashboard } from './cc-cellar-dashboard.js'
 * @import { CellarCredentials, CellarDashboardCredentialsStateLoaded, CellarDashboardCredentialsStateRenewing } from './cc-cellar-dashboard.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-cellar-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    explorerUrlPattern: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcCellarDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, explorerUrlPattern } = context;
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
    const cellarPromise = ccApiClient.send(new GetCellarInfoCommand({ ownerId, addonId }), { signal });
    const credentialsPromise = ccApiClient.send(new GetCellarCredentialsCommand({ ownerId, addonId }), { signal });

    function fetchConfigFileUrl() {
      return ccApiClient
        .send(new GetCellarCredentialsPresignedUrlCommand({ ownerId, addonId }), { signal })
        .then(({ url }) => url);
    }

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
          explorerUrl: explorerUrlPattern?.replace(':id', addonId),
        });
      })
      .catch(onLoadingError('headerState'));

    cellarPromise
      .then(({ createdAt, buckets, traffic }) => {
        updateComponent('infoState', {
          type: 'loaded',
          creationDate: createdAt,
          bucketCount: buckets.count,
          objectCount: buckets.objects,
          inboundTraffic: traffic.inbound,
          outboundTraffic: traffic.outbound,
          usedSpace: buckets.size,
        });
      })
      .catch(onLoadingError('infoState'));

    Promise.all([credentialsPromise, fetchConfigFileUrl()])
      .then(([{ host, keyId, keySecret }, configFileUrl]) => {
        updateComponent('credentialsState', { type: 'loaded', host, keyId, keySecret, configFileUrl });
      })
      .catch(onLoadingError('credentialsState'));

    /**
     * @param {'loaded' | 'renewing'} type
     * @param {Partial<CellarCredentials>} [changes]
     */
    function updateCredentials(type, changes = {}) {
      updateComponent(
        'credentialsState',
        /** @param {CellarDashboardCredentialsStateLoaded | CellarDashboardCredentialsStateRenewing} state */
        (state) => {
          Object.assign(state, changes, { type });
        },
      );
    }

    onEvent('cc-addon-credentials-renew-secret', async () => {
      updateCredentials('renewing');

      try {
        const { host, keyId, keySecret } = await ccApiClient.send(
          new RenewCellarCredentialsCommand({ ownerId, addonId }),
        );
        // The previous secret is already invalid: show the new one without waiting for the s3cfg file URL.
        updateCredentials('renewing', { host, keyId, keySecret });
        notifySuccess(i18n('cc-addon-credentials.renew-secret.success'));
      } catch (error) {
        console.error(error);
        updateCredentials('loaded');
        notifyError(i18n('cc-addon-credentials.renew-secret.error'));
        return;
      }

      try {
        updateCredentials('loaded', { configFileUrl: await fetchConfigFileUrl() });
      } catch (error) {
        unlessAborted(signal, error, () => {
          console.error(error);
          updateCredentials('loaded');
          notify({
            message: i18n('cc-addon-credentials.get-credentials.error'),
            intent: 'danger',
            options: { timeout: 0 },
          });
        });
      }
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
        updateComponent('headerState', (state) => {
          if (state.type === 'loaded') {
            state.name = name;
          }
        });
      },
    });
  },
});
