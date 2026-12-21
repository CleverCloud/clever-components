import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { CheckOtoroshiVersionCommand } from '@clevercloud/client/cc-api-commands/otoroshi/check-otoroshi-version-command.js';
import { CreateOtoroshiNetworkGroupCommand } from '@clevercloud/client/cc-api-commands/otoroshi/create-otoroshi-network-group-command.js';
import { DeleteOtoroshiNetworkGroupCommand } from '@clevercloud/client/cc-api-commands/otoroshi/delete-otoroshi-network-group-command.js';
import { GetOtoroshiInfoCommand } from '@clevercloud/client/cc-api-commands/otoroshi/get-otoroshi-info-command.js';
import { RebootOtoroshiCommand } from '@clevercloud/client/cc-api-commands/otoroshi/reboot-otoroshi-command.js';
import { RebuildOtoroshiCommand } from '@clevercloud/client/cc-api-commands/otoroshi/rebuild-otoroshi-command.js';
import { UpdateOtoroshiVersionCommand } from '@clevercloud/client/cc-api-commands/otoroshi/update-otoroshi-version-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { runAddonHeaderRebuild, runAddonHeaderRestart } from '../../lib/addon-dashboard/header.js';
import { runAddonVersionUpdate } from '../../lib/addon-dashboard/version.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import { formatVersionState, getGrafanaAppLink } from '../cc-addon-info/cc-addon-info.client.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-otoroshi-dashboard.js';

/**
 * @import { CcOtoroshiDashboard } from './cc-otoroshi-dashboard.js'
 * @import { OtoroshiNetworkGroup } from './cc-otoroshi-dashboard.types.js'
 * @import { AddonVersionState } from '../cc-addon-info/cc-addon-info.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-otoroshi-dashboard',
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
  /** @param {OnContextUpdateArgs<CcOtoroshiDashboard>} args */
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
    updateComponent('credentialsState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const otoroshiPromise = ccApiClient.send(new GetOtoroshiInfoCommand({ addonId }), { signal }).then((otoroshi) => {
      logsUrl = logsUrlPattern.replace(':id', otoroshi.resources.entrypoint);
      return otoroshi;
    });
    const versionPromise = ccApiClient.send(new CheckOtoroshiVersionCommand({ addonId }), { signal });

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

    Promise.all([addonPromise, otoroshiPromise, zonePromise])
      .then(([addon, otoroshi, zone]) => {
        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
          accessUrl: otoroshi.accessUrl,
          logsUrl,
          productStatus,
        });
      })
      .catch(onLoadingError('headerState'));

    /** @param {string | undefined} id */
    function getAddonUrl(id) {
      return id == null ? null : addonDashboardUrlPattern.replace(':id', id);
    }

    Promise.all([addonPromise, otoroshiPromise, versionPromise])
      .then(async ([addon, otoroshi, versionInfo]) => {
        const { entrypoint: javaAppId, redisId, cellarId, pulsarId, elasticId, postgresqlId } = otoroshi.resources;
        const grafanaUrl = await getGrafanaAppLink({
          grafanaLink,
          ownerId,
          dashboardPath: '/d/runtime/application-runtime',
          appId: javaAppId,
          ccApiClient,
          signal,
        });

        updateComponent('infoState', {
          type: 'loaded',
          version: formatVersionState(versionInfo),
          creationDate: addon.createdAt,
          grafanaUrl,
          scalabilityUrl: scalabilityUrlPattern.replace(':id', javaAppId),
          javaAppUrl: appOverviewUrlPattern.replace(':id', javaAppId),
          redisUrl: addonDashboardUrlPattern.replace(':id', redisId),
          cellarUrl: getAddonUrl(cellarId),
          pulsarUrl: getAddonUrl(pulsarId),
          elasticsearchUrl: getAddonUrl(elasticId),
          postgresqlUrl: getAddonUrl(postgresqlId),
        });
      })
      .catch(onLoadingError('infoState'));

    otoroshiPromise
      .then(({ initialCredentials, api, features }) => {
        const group = features.networkGroup;
        updateComponent('credentialsState', {
          type: 'loaded',
          initialUser: initialCredentials.user,
          initialPassword: initialCredentials.password,
          apiUser: api.user,
          apiSecret: api.secret,
          apiUrl: api.url,
          swaggerUrl: api.swaggerUrl,
          networkGroup: group == null ? { status: 'disabled' } : { status: 'enabled', id: group.id },
        });
      })
      .catch(onLoadingError('credentialsState'));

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
      docsUrl: getDocUrl('/addons/otoroshi'),
    };

    onEvent('cc-addon-restart', () =>
      runAddonHeaderRestart(headerActionOptions, () => ccApiClient.send(new RebootOtoroshiCommand({ addonId }))),
    );
    onEvent('cc-addon-rebuild', () =>
      runAddonHeaderRebuild(headerActionOptions, () => ccApiClient.send(new RebuildOtoroshiCommand({ addonId }))),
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
        sendUpdate: () => ccApiClient.send(new UpdateOtoroshiVersionCommand({ addonId, targetVersion })),
        checkVersion: () => ccApiClient.send(new CheckOtoroshiVersionCommand({ addonId })),
        getLogsUrl: () => logsUrl,
        signal,
      });
    });

    /** @param {OtoroshiNetworkGroup} networkGroup */
    function updateNetworkGroup(networkGroup) {
      updateComponent('credentialsState', (state) => {
        if (state.type === 'loaded') {
          state.networkGroup = networkGroup;
        }
      });
    }

    onEvent('cc-ng-enable', async () => {
      const { credentialsState } = component;
      if (credentialsState.type !== 'loaded' || credentialsState.networkGroup.status !== 'disabled') {
        return;
      }

      updateNetworkGroup({ status: 'enabling' });
      try {
        const otoroshi = await ccApiClient.send(new CreateOtoroshiNetworkGroupCommand({ addonId }));
        updateNetworkGroup({ status: 'enabled', id: otoroshi.features.networkGroup.id });
        notifySuccess(i18n('cc-addon-credentials.ng-standard.enabling.success'));
      } catch (error) {
        console.error(error);
        updateNetworkGroup({ status: 'disabled' });
        notifyError(i18n('cc-addon-credentials.ng-standard.enabling.error'));
      }
    });

    onEvent('cc-ng-disable', async () => {
      const { credentialsState } = component;
      if (credentialsState.type !== 'loaded' || credentialsState.networkGroup.status !== 'enabled') {
        return;
      }

      const { id } = credentialsState.networkGroup;
      updateNetworkGroup({ status: 'disabling', id });
      try {
        await ccApiClient.send(new DeleteOtoroshiNetworkGroupCommand({ addonId }));
        updateNetworkGroup({ status: 'disabled' });
        notifySuccess(i18n('cc-addon-credentials.ng-standard.disabling.success'));
      } catch (error) {
        console.error(error);
        updateNetworkGroup({ status: 'enabled', id });
        notifyError(i18n('cc-addon-credentials.ng-standard.disabling.error'));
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
          if (state.type !== 'loading' && state.type !== 'error') {
            state.name = name;
          }
        });
      },
    });
  },
});
