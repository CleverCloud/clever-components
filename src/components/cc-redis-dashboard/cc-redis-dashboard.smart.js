import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetRedisInfoCommand } from '@clevercloud/client/cc-api-commands/redis/get-redis-info-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-redis-dashboard.js';

/**
 * @import { CcRedisDashboard } from './cc-redis-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

const PLAN_FEATURE_CODES = ['cpu', 'max-db-size', 'connection-limit', 'databases'];

defineSmartComponent({
  selector: 'cc-redis-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    explorerUrlPattern: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcRedisDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, explorerUrlPattern } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const redisPromise = ccApiClient.send(new GetRedisInfoCommand({ addonId }), { signal });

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
          explorerUrl: explorerUrlPattern == null ? null : explorerUrlPattern.replace(':id', addonId),
        });
      })
      .catch(onLoadingError('headerState'));

    Promise.all([addonPromise, redisPromise])
      .then(([addon, redis]) => {
        updateComponent('infoState', {
          type: 'loaded',
          version: redis.version,
          creationDate: addon.createdAt,
          planName: addon.plan.name,
          planFeatures: getPlanFeatures(addon.plan, PLAN_FEATURE_CODES),
          encryption: redis.features.find((feature) => feature.name === 'encryption')?.isEnabled,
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
