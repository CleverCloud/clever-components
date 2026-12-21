import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetPostgresqlInfoCommand } from '@clevercloud/client/cc-api-commands/postgresql/get-postgresql-info-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-postgresql-dashboard.js';

/**
 * @import { CcPostgresqlDashboard } from './cc-postgresql-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

const PLAN_FEATURE_CODES = ['cpu', 'memory', 'connection-limit', 'disk-size'];

defineSmartComponent({
  selector: 'cc-postgresql-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    supportUrl: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcPostgresqlDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, supportUrl } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('supportUrl', supportUrl ?? null);
    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const postgresqlPromise = ccApiClient.send(new GetPostgresqlInfoCommand({ addonId }), { signal });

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

    Promise.all([addonPromise, postgresqlPromise])
      .then(([addon, postgresql]) => {
        updateComponent('infoState', {
          type: 'loaded',
          version: postgresql.version,
          creationDate: addon.createdAt,
          planName: addon.plan.name,
          // The API exposes the "Max db size" feature with the `disk-size` code
          planFeatures: getPlanFeatures(addon.plan, PLAN_FEATURE_CODES, { 'disk-size': 'max-db-size' }),
          encryption: postgresql.features.find((feature) => feature.name === 'encryption')?.isEnabled,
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
