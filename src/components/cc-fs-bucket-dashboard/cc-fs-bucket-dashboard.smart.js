import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-fs-bucket-dashboard.js';

/**
 * @import { CcFsBucketDashboard } from './cc-fs-bucket-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-fs-bucket-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    appInformationUrlPattern: { type: String },
  },
  /** @param {OnContextUpdateArgs<CcFsBucketDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, appInformationUrlPattern } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    // FS Buckets of PHP FTP applications share the ID of their application and can only be deleted along with it
    const ftpAppUrl = addonId.startsWith('app_') ? appInformationUrlPattern.replace(':id', addonId) : null;

    updateComponent('ftpAppUrl', ftpAppUrl);
    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );

    /**
     * @param {'headerState' | 'infoState'} stateName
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
        updateComponent('infoState', {
          type: 'loaded',
          creationDate: addon.createdAt,
          planName: addon.plan.name,
          // The API does not provide any `nameCode` for this feature
          mounts: addon.plan.features.find((feature) => feature.name === 'Mounts')?.value,
        });
      })
      .catch(onLoadingError('infoState'));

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
