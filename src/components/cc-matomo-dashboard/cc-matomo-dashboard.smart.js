import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { CheckMatomoVersionCommand } from '@clevercloud/client/cc-api-commands/matomo/check-matomo-version-command.js';
import { GetMatomoInfoCommand } from '@clevercloud/client/cc-api-commands/matomo/get-matomo-info-command.js';
import { RebootMatomoCommand } from '@clevercloud/client/cc-api-commands/matomo/reboot-matomo-command.js';
import { RebuildMatomoCommand } from '@clevercloud/client/cc-api-commands/matomo/rebuild-matomo-command.js';
import { UpdateMatomoVersionCommand } from '@clevercloud/client/cc-api-commands/matomo/update-matomo-version-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { runAddonHeaderRebuild, runAddonHeaderRestart } from '../../lib/addon-dashboard/header.js';
import { runAddonVersionUpdate } from '../../lib/addon-dashboard/version.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { formatVersionState, getGrafanaAppLink } from '../cc-addon-info/cc-addon-info.client.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-matomo-dashboard.js';

/**
 * @import { CcMatomoDashboard } from './cc-matomo-dashboard.js'
 * @import { MatomoInfo as MatomoDashboardInfo } from './cc-matomo-dashboard.types.js'
 * @import { MatomoInfo } from '@clevercloud/client/cc-api-commands/matomo/matomo.types.js'
 * @import { AddonVersionState } from '../cc-addon-info/cc-addon-info.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-matomo-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    addonDashboardUrlPattern: { type: String },
    appOverviewUrlPattern: { type: String },
    logsUrlPattern: { type: String },
    scalabilityUrlPattern: { type: String },
    grafanaLink: { type: Object, optional: true },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcMatomoDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const {
      apiConfig,
      ownerId,
      addonId,
      addonDashboardUrlPattern,
      appOverviewUrlPattern,
      logsUrlPattern,
      scalabilityUrlPattern,
      grafanaLink,
      productStatus,
    } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    let logsUrl = '';
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const matomoPromise = ccApiClient.send(new GetMatomoInfoCommand({ addonId }), { signal }).then((matomo) => {
      logsUrl = logsUrlPattern.replace(':id', matomo.resources.entrypoint);
      return matomo;
    });
    const versionPromise = ccApiClient.send(new CheckMatomoVersionCommand({ addonId }), { signal });

    /**
     * @param {MatomoInfo['resources']} resources
     * @returns {Pick<MatomoDashboardInfo, 'phpAppUrl' | 'mysqlUrl' | 'redisUrl' | 'materiaKvUrl'>}
     */
    function getResourceUrls({ entrypoint, mysqlId, redisId, kvId }) {
      return {
        phpAppUrl: appOverviewUrlPattern.replace(':id', entrypoint),
        mysqlUrl: addonDashboardUrlPattern.replace(':id', mysqlId),
        redisUrl: redisId == null ? null : addonDashboardUrlPattern.replace(':id', redisId),
        materiaKvUrl: kvId == null ? null : addonDashboardUrlPattern.replace(':id', kvId),
      };
    }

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

    Promise.all([addonPromise, matomoPromise, zonePromise])
      .then(([addon, matomo, zone]) => {
        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
          accessUrl: matomo.accessUrl,
          logsUrl,
          productStatus,
        });
      })
      .catch(onLoadingError('headerState'));

    Promise.all([addonPromise, matomoPromise, versionPromise])
      .then(async ([addon, matomo, versionInfo]) => {
        const phpAppId = matomo.resources.entrypoint;
        const grafanaUrl = await getGrafanaAppLink({
          grafanaLink,
          ownerId,
          dashboardPath: '/d/runtime/application-runtime',
          appId: phpAppId,
          ccApiClient,
          signal,
        });

        updateComponent('infoState', {
          type: 'loaded',
          version: formatVersionState(versionInfo),
          creationDate: addon.createdAt,
          grafanaUrl,
          scalabilityUrl: scalabilityUrlPattern.replace(':id', phpAppId),
          ...getResourceUrls(matomo.resources),
        });
      })
      .catch(onLoadingError('infoState'));

    /** @param {'loaded' | 'restarting' | 'rebuilding'} type */
    function setHeaderStateType(type) {
      updateComponent('headerState', (state) => {
        if (state.type !== 'loading' && state.type !== 'error') {
          state.type = type;
        }
      });
    }

    const headerActionOptions = {
      setHeaderStateType,
      getLogsUrl: () => logsUrl,
      docsUrl: getDocUrl('/addons/matomo'),
    };

    onEvent('cc-addon-restart', () =>
      runAddonHeaderRestart(headerActionOptions, () => ccApiClient.send(new RebootMatomoCommand({ addonId }))),
    );
    onEvent('cc-addon-rebuild', () =>
      runAddonHeaderRebuild(headerActionOptions, () => ccApiClient.send(new RebuildMatomoCommand({ addonId }))),
    );

    /** @param {AddonVersionState} version */
    function updateVersion(version) {
      updateComponent('infoState', (state) => {
        if (state.type === 'loaded') {
          state.version = version;
        }
      });
    }

    onEvent('cc-addon-version-change', (targetVersion) => {
      const { infoState } = component;
      if (infoState.type !== 'loaded' || infoState.version.stateType !== 'update-available') {
        return;
      }

      runAddonVersionUpdate({
        version: infoState.version,
        targetVersion,
        setVersion: updateVersion,
        sendUpdate: async () => {
          const matomo = await ccApiClient.send(new UpdateMatomoVersionCommand({ addonId, targetVersion }));
          updateComponent('infoState', (state) => {
            if (state.type === 'loaded') {
              // Moving to Matomo 6 or later deletes the Redis add-on of single-instance add-ons
              Object.assign(state, getResourceUrls(matomo.resources));
            }
          });
        },
        checkVersion: () => ccApiClient.send(new CheckMatomoVersionCommand({ addonId })),
        getLogsUrl: () => logsUrl,
        signal,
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
        updateComponent('headerState', (state) => {
          if (state.type !== 'loading' && state.type !== 'error') {
            state.name = name;
          }
        });
      },
    });
  },
});
