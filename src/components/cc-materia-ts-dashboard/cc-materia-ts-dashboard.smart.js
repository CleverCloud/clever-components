import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetMateriaTsInfoCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-info-command.js';
import { GetMateriaTsQuotaBoundsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-quota-bounds-command.js';
import { GetMateriaTsUsageCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-usage-command.js';
import { UpdateMateriaTsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getGrafanaAppLink } from '../../lib/addon-dashboard/grafana.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-materia-ts-dashboard.js';

/**
 * @import { MateriaTsQuotaName } from './cc-materia-ts-dashboard.types.js'
 * @import { CcMateriaTsDashboard } from './cc-materia-ts-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

// There is no Grafana dashboard dedicated to Materia TS yet, so we open the home of the organisation
const GRAFANA_DASHBOARD_PATH = '/d/home/clever-cloud-metrics-home';

defineSmartComponent({
  selector: 'cc-materia-ts-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    grafanaLink: { type: Object, optional: true },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcMateriaTsDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, grafanaLink, productStatus } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    // -- LOADING

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('endpointsState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const materiaTsPromise = ccApiClient.send(new GetMateriaTsInfoCommand({ ownerId, addonId }), { signal });
    // The usage and the bounds only complete the block: without them, we still display everything else.
    const usagePromise = ccApiClient
      .send(new GetMateriaTsUsageCommand({ ownerId, addonId }), { signal })
      .catch(onOptionalLoadingError);
    const boundsPromise = ccApiClient
      .send(new GetMateriaTsQuotaBoundsCommand(), { signal })
      .catch(onOptionalLoadingError);

    /**
     * @param {unknown} error
     * @returns {null}
     */
    function onOptionalLoadingError(error) {
      unlessAborted(signal, error, () => console.error(error));
      return null;
    }

    /**
     * @param {'headerState' | 'infoState' | 'endpointsState'} stateName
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

    Promise.all([addonPromise, materiaTsPromise, usagePromise, boundsPromise])
      .then(async ([addon, materiaTs, usage, bounds]) => {
        const grafanaUrl = await getGrafanaAppLink({
          grafanaLink,
          ownerId,
          dashboardPath: GRAFANA_DASHBOARD_PATH,
          appId: addon.realId,
          ccApiClient,
          signal,
        });

        updateComponent('infoState', {
          type: 'loaded',
          version: materiaTs.warp10Cluster.version ?? null,
          creationDate: addon.createdAt,
          grafanaUrl,
          activeSeries: {
            used: usage?.activeSeries.used ?? null,
            limit: materiaTs.maxActiveSeries,
            bounds: bounds?.maxActiveSeries ?? null,
          },
          pointsPerDay: {
            used: usage?.pointsPerDay.used ?? null,
            limit: materiaTs.maxPointsPerDay,
            bounds: bounds?.maxPointsPerDay ?? null,
          },
        });
      })
      .catch(onLoadingError('infoState'));

    materiaTsPromise
      .then((materiaTs) => {
        updateComponent('endpointsState', {
          type: 'loaded',
          endpoints: materiaTs.endpoints.map(({ name, url, documentationUrl }) => ({ name, url, documentationUrl })),
        });
      })
      .catch(onLoadingError('endpointsState'));

    // -- QUOTAS

    /**
     * @param {MateriaTsQuotaName} quota
     * @param {number} limit
     */
    function getUpdateCommand(quota, limit) {
      return quota === 'activeSeries'
        ? new UpdateMateriaTsCommand({ ownerId, addonId, maxActiveSeries: limit })
        : new UpdateMateriaTsCommand({ ownerId, addonId, maxPointsPerDay: limit });
    }

    onEvent('cc-materia-ts-quota-change', ({ quota, limit }) => {
      const { infoState } = component;
      if (infoState.type !== 'loaded') {
        return;
      }

      updateComponent('infoState', { ...infoState, type: 'updating-quota', updatingQuota: quota });

      ccApiClient
        .send(getUpdateCommand(quota, limit), { signal })
        .then((materiaTs) => {
          updateComponent('infoState', {
            ...infoState,
            activeSeries: { ...infoState.activeSeries, limit: materiaTs.maxActiveSeries },
            pointsPerDay: { ...infoState.pointsPerDay, limit: materiaTs.maxPointsPerDay },
          });
          notifySuccess(i18n('cc-materia-ts-dashboard.quota.update.success'));
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            updateComponent('infoState', infoState);
            notifyError(i18n('cc-materia-ts-dashboard.quota.update.error'));
          }),
        );
    });

    // -- ADMIN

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
