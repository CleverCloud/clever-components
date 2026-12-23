import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { CheckKeycloakVersionCommand } from '@clevercloud/client/cc-api-commands/keycloak/check-keycloak-version-command.js';
import { CreateKeycloakNetworkGroupCommand } from '@clevercloud/client/cc-api-commands/keycloak/create-keycloak-network-group-command.js';
import { DeleteKeycloakNetworkGroupCommand } from '@clevercloud/client/cc-api-commands/keycloak/delete-keycloak-network-group-command.js';
import { GetKeycloakInfoCommand } from '@clevercloud/client/cc-api-commands/keycloak/get-keycloak-info-command.js';
import { RebootKeycloakCommand } from '@clevercloud/client/cc-api-commands/keycloak/reboot-keycloak-command.js';
import { RebuildKeycloakCommand } from '@clevercloud/client/cc-api-commands/keycloak/rebuild-keycloak-command.js';
import { UpdateKeycloakVersionCommand } from '@clevercloud/client/cc-api-commands/keycloak/update-keycloak-version-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getGrafanaAppLink } from '../../lib/addon-dashboard/grafana.js';
import { runAddonHeaderRebuild, runAddonHeaderRestart } from '../../lib/addon-dashboard/header.js';
import { formatVersionState, runAddonVersionUpdate } from '../../lib/addon-dashboard/version.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-keycloak-dashboard.js';

/**
 * @import { CcKeycloakDashboard } from './cc-keycloak-dashboard.js'
 * @import { KeycloakDashboardCredentialsStateLoaded, KeycloakDashboardHeaderState, KeycloakNetworkGroup } from './cc-keycloak-dashboard.types.js'
 * @import { AddonCredentialNgDisabled, AddonCredentialNgEnabled } from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js'
 * @import { AddonVersionState } from '../cc-addon-version/cc-addon-version.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-keycloak-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    addonDashboardUrlPattern: { type: String },
    appOverviewUrlPattern: { type: String },
    logsUrlPattern: { type: String },
    grafanaLink: { type: Object, optional: true },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcKeycloakDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const {
      apiConfig,
      ownerId,
      addonId,
      addonDashboardUrlPattern,
      appOverviewUrlPattern,
      logsUrlPattern,
      grafanaLink,
      productStatus,
    } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    const docsUrl = getDocUrl('/addons/keycloak');
    let logsUrl = '';
    /** @type {string|null} set after a rename, in case the header is still loading at that time */
    let newName = null;

    // -- LOADING

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('credentialsState', { type: 'loading' });

    // Each resource is fetched once and shared between the blocks that need it.
    // A block only fails if one of the resources it depends on fails.
    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const keycloakPromise = ccApiClient.send(new GetKeycloakInfoCommand({ addonId }), { signal }).then((keycloak) => {
      logsUrl = logsUrlPattern.replace(':id', keycloak.resources.entrypoint);
      return keycloak;
    });
    const versionPromise = ccApiClient.send(new CheckKeycloakVersionCommand({ addonId }), { signal });

    /**
     * @param {'credentialsState'|'headerState'|'infoState'} stateName
     * @returns {(error: Error) => void}
     */
    function onLoadingError(stateName) {
      return (error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent(stateName, { type: 'error' });
        });
    }

    Promise.all([addonPromise, keycloakPromise, zonePromise])
      .then(([addon, keycloak, zone]) => {
        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
          accessUrl: keycloak.accessUrl,
          logsUrl,
          productStatus,
        });
      })
      .catch(onLoadingError('headerState'));

    Promise.all([addonPromise, keycloakPromise, versionPromise])
      .then(async ([addon, keycloak, versionInfo]) => {
        const { entrypoint: javaAppId, pgsqlId, fsbucketId } = keycloak.resources;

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
          monthlyActiveUsers: keycloak.monthlyActiveUsers ?? null,
          javaAppUrl: appOverviewUrlPattern.replace(':id', javaAppId),
          postgresqlUrl: addonDashboardUrlPattern.replace(':id', pgsqlId),
          fsBucketUrl: addonDashboardUrlPattern.replace(':id', fsbucketId),
        });
      })
      .catch(onLoadingError('infoState'));

    keycloakPromise
      .then((keycloak) => {
        updateComponent('credentialsState', {
          type: 'loaded',
          initialUser: keycloak.initialCredentials.user,
          initialPassword: keycloak.initialCredentials.password,
          networkGroup: formatNetworkGroup(keycloak.features.networkGroup),
        });
      })
      .catch(onLoadingError('credentialsState'));

    // -- HEADER

    /** @param {'loaded'|'restarting'|'rebuilding'} type */
    function setHeaderStateType(type) {
      updateComponent(
        'headerState',
        /** @param {KeycloakDashboardHeaderState} state */
        (state) => {
          state.type = type;
        },
      );
    }

    const headerActionOptions = { setHeaderStateType, getLogsUrl: () => logsUrl, docsUrl };

    onEvent('cc-addon-restart', () =>
      runAddonHeaderRestart(headerActionOptions, () => ccApiClient.send(new RebootKeycloakCommand({ addonId }))),
    );
    onEvent('cc-addon-rebuild', () =>
      runAddonHeaderRebuild(headerActionOptions, () => ccApiClient.send(new RebuildKeycloakCommand({ addonId }))),
    );

    // -- INFO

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
      if (infoState.type !== 'loaded' || infoState.version.type !== 'update-available') {
        return;
      }

      runAddonVersionUpdate({
        version: infoState.version,
        targetVersion,
        setVersion: updateVersion,
        sendUpdate: () => ccApiClient.send(new UpdateKeycloakVersionCommand({ addonId, targetVersion })),
        checkVersion: () => ccApiClient.send(new CheckKeycloakVersionCommand({ addonId })),
        getLogsUrl: () => logsUrl,
        signal,
      });
    });

    // -- CREDENTIALS

    /** @param {KeycloakNetworkGroup} networkGroup */
    function updateNetworkGroup(networkGroup) {
      updateComponent(
        'credentialsState',
        /** @param {KeycloakDashboardCredentialsStateLoaded} state */
        (state) => {
          state.networkGroup = networkGroup;
        },
      );
    }

    onEvent('cc-ng-enable', () => {
      updateNetworkGroup({ status: 'enabling' });

      ccApiClient
        .send(new CreateKeycloakNetworkGroupCommand({ addonId }))
        .then((keycloak) => {
          updateNetworkGroup({ status: 'enabled', id: keycloak.features.networkGroup.id });
          notifySuccess(i18n('cc-addon-credentials.ng-multi-instances.enabling.success'));
        })
        .catch((error) => {
          console.error(error);
          updateNetworkGroup({ status: 'disabled' });
          notifyError(i18n('cc-addon-credentials.ng-multi-instances.enabling.error'));
        });
    });

    onEvent('cc-ng-disable', () => {
      const { networkGroup } = /** @type {KeycloakDashboardCredentialsStateLoaded} */ (component.credentialsState);
      const { id } = /** @type {AddonCredentialNgEnabled} */ (networkGroup);
      updateNetworkGroup({ status: 'disabling', id });

      ccApiClient
        .send(new DeleteKeycloakNetworkGroupCommand({ addonId }))
        .then(() => {
          updateNetworkGroup({ status: 'disabled' });
          notifySuccess(i18n('cc-addon-credentials.ng-multi-instances.disabling.success'));
        })
        .catch((error) => {
          console.error(error);
          updateNetworkGroup({ status: 'enabled', id });
          notifyError(i18n('cc-addon-credentials.ng-multi-instances.disabling.error'));
        });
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
        updateComponent(
          'headerState',
          /** @param {KeycloakDashboardHeaderState} state */
          (state) => {
            if (state.type !== 'loading' && state.type !== 'error') {
              state.name = name;
            }
          },
        );
      },
    });
  },
});

/**
 * @param {{ id: string } | null | undefined} networkGroup
 * @returns {AddonCredentialNgEnabled | AddonCredentialNgDisabled}
 */
function formatNetworkGroup(networkGroup) {
  return networkGroup == null ? { status: 'disabled' } : { status: 'enabled', id: networkGroup.id };
}
