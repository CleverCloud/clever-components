import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { CheckMetabaseVersionCommand } from '@clevercloud/client/cc-api-commands/metabase/check-metabase-version-command.js';
import { GetMetabaseInfoCommand } from '@clevercloud/client/cc-api-commands/metabase/get-metabase-info-command.js';
import { RebootMetabaseCommand } from '@clevercloud/client/cc-api-commands/metabase/reboot-metabase-command.js';
import { RebuildMetabaseCommand } from '@clevercloud/client/cc-api-commands/metabase/rebuild-metabase-command.js';
import { UpdateMetabaseVersionCommand } from '@clevercloud/client/cc-api-commands/metabase/update-metabase-version-command.js';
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
import './cc-metabase-dashboard.js';

/**
 * @import { CcMetabaseDashboard } from './cc-metabase-dashboard.js'
 * @import { AddonVersionState } from '../cc-addon-info/cc-addon-info.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-metabase-dashboard',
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
  /** @param {OnContextUpdateArgs<CcMetabaseDashboard>} args */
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
    const metabasePromise = ccApiClient.send(new GetMetabaseInfoCommand({ addonId }), { signal }).then((metabase) => {
      logsUrl = logsUrlPattern.replace(':id', metabase.resources.entrypoint);
      return metabase;
    });
    const versionPromise = ccApiClient.send(new CheckMetabaseVersionCommand({ addonId }), { signal });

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

    Promise.all([addonPromise, metabasePromise, zonePromise])
      .then(([addon, metabase, zone]) => {
        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
          accessUrl: metabase.accessUrl,
          logsUrl,
          productStatus,
        });
      })
      .catch(onLoadingError('headerState'));

    Promise.all([addonPromise, metabasePromise, versionPromise])
      .then(async ([addon, metabase, versionInfo]) => {
        const { entrypoint: javaAppId, pgsqlId } = metabase.resources;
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
          postgresqlUrl: pgsqlId == null ? null : addonDashboardUrlPattern.replace(':id', pgsqlId),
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
      docsUrl: getDocUrl('/addons/metabase'),
    };

    onEvent('cc-addon-restart', () =>
      runAddonHeaderRestart(headerActionOptions, () => ccApiClient.send(new RebootMetabaseCommand({ addonId }))),
    );
    onEvent('cc-addon-rebuild', () =>
      runAddonHeaderRebuild(headerActionOptions, () => ccApiClient.send(new RebuildMetabaseCommand({ addonId }))),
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
        sendUpdate: () => ccApiClient.send(new UpdateMetabaseVersionCommand({ addonId, targetVersion })),
        checkVersion: () => ccApiClient.send(new CheckMetabaseVersionCommand({ addonId })),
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
