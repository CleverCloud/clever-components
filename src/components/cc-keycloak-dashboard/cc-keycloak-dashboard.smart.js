import { DeleteAddonCommand } from '@clevercloud/client/cc-api-commands/addon/delete-addon-command.js';
import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { UpdateAddonCommand } from '@clevercloud/client/cc-api-commands/addon/update-addon-command.js';
import { CheckKeycloakVersionCommand } from '@clevercloud/client/cc-api-commands/keycloak/check-keycloak-version-command.js';
import { CreateKeycloakNetworkGroupCommand } from '@clevercloud/client/cc-api-commands/keycloak/create-keycloak-network-group-command.js';
import { DeleteKeycloakNetworkGroupCommand } from '@clevercloud/client/cc-api-commands/keycloak/delete-keycloak-network-group-command.js';
import { GetKeycloakInfoCommand } from '@clevercloud/client/cc-api-commands/keycloak/get-keycloak-info-command.js';
import { RebootKeycloakCommand } from '@clevercloud/client/cc-api-commands/keycloak/reboot-keycloak-command.js';
import { RebuildKeycloakCommand } from '@clevercloud/client/cc-api-commands/keycloak/rebuild-keycloak-command.js';
import { UpdateKeycloakVersionCommand } from '@clevercloud/client/cc-api-commands/keycloak/update-keycloak-version-command.js';
import { ListTagCommand } from '@clevercloud/client/cc-api-commands/tag/list-tag-command.js';
import { UpdateTagCommand } from '@clevercloud/client/cc-api-commands/tag/update-tag-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { notify, notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import {
  CcAddonNameWasChangedEvent,
  CcAddonTagsWasChangedEvent,
  CcAddonWasDeletedEvent,
} from '../cc-addon-admin/cc-addon-admin.events.js';
import { formatVersionState, getGrafanaAppLink } from '../cc-addon-info/cc-addon-info.client.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-keycloak-dashboard.js';

/**
 * @import { CcKeycloakDashboard } from './cc-keycloak-dashboard.js'
 * @import { KeycloakDashboardCredentialsStateLoaded, KeycloakDashboardHeaderState, KeycloakDashboardInfoStateLoaded, KeycloakNetworkGroup } from './cc-keycloak-dashboard.types.js'
 * @import { AddonAdminState, AddonAdminStateSaving } from '../cc-addon-admin/cc-addon-admin.types.js'
 * @import { AddonCredentialNgDisabled, AddonCredentialNgEnabled } from '../cc-addon-credentials-content/cc-addon-credentials-content.types.js'
 * @import { AddonVersionState, AddonVersionStateRequestingUpdate, AddonVersionStateUpdateAvailable } from '../cc-addon-info/cc-addon-info.types.js'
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
    updateComponent('adminState', { type: 'loading' });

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
    const tagsPromise = ccApiClient.send(new ListTagCommand({ ownerId, addonId }), { signal });

    /**
     * @param {'adminState'|'credentialsState'|'headerState'|'infoState'} stateName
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
          monthlyActiveUsers: keycloak.monthlyActiveUsers,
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

    Promise.all([addonPromise, tagsPromise])
      .then(([addon, tags]) => {
        updateComponent('adminState', { type: 'loaded', id: addon.id, name: addon.name, tags });
      })
      .catch(onLoadingError('adminState'));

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

    onEvent('cc-addon-restart', () => {
      setHeaderStateType('restarting');

      ccApiClient
        .send(new RebootKeycloakCommand({ addonId }))
        .then(() => {
          notify({
            intent: 'success',
            message: i18n('cc-addon-header.restart.success.message', { logsUrl, docsUrl }),
            title: i18n('cc-addon-header.restart.success.title'),
            options: {
              timeout: 0,
              closeable: true,
            },
          });
        })
        .catch((error) => {
          console.error(error);
          notifyError(i18n('cc-addon-header.restart.error'));
        })
        .finally(() => {
          setHeaderStateType('loaded');
        });
    });

    onEvent('cc-addon-rebuild', () => {
      setHeaderStateType('rebuilding');

      ccApiClient
        .send(new RebuildKeycloakCommand({ addonId }))
        .then(() => {
          notify({
            intent: 'success',
            message: i18n('cc-addon-header.rebuild.success.message', { logsUrl, docsUrl }),
            title: i18n('cc-addon-header.rebuild.success.title'),
            options: {
              timeout: 0,
              closeable: true,
            },
          });
        })
        .catch((error) => {
          console.error(error);
          notifyError(i18n('cc-addon-header.rebuild.error'));
        })
        .finally(() => {
          setHeaderStateType('loaded');
        });
    });

    // -- INFO

    /** @param {'requesting-update'|'update-available'} stateType */
    function setVersionStateType(stateType) {
      updateComponent(
        'infoState',
        /** @param {KeycloakDashboardInfoStateLoaded & { version: AddonVersionStateUpdateAvailable | AddonVersionStateRequestingUpdate }} state */
        (state) => {
          state.version.stateType = stateType;
        },
      );
    }

    onEvent('cc-addon-version-change', (targetVersion) => {
      setVersionStateType('requesting-update');

      ccApiClient
        .send(new UpdateKeycloakVersionCommand({ addonId, targetVersion }))
        .then(() =>
          ccApiClient
            .send(new CheckKeycloakVersionCommand({ addonId }))
            .then(formatVersionState)
            // The update itself succeeded: a failing check must not be reported as a failing update.
            .catch(
              /** @returns {null} */
              (error) => {
                console.error(error);
                return null;
              },
            ),
        )
        .then((checkedVersion) => {
          notifySuccess(
            i18n('cc-addon-info.version.update.success.content', { logsUrl }),
            i18n('cc-addon-info.version.update.success.heading', { version: targetVersion }),
          );
          updateComponent(
            'infoState',
            /** @param {KeycloakDashboardInfoStateLoaded} state */
            (state) => {
              const previousVersion = /** @type {AddonVersionStateRequestingUpdate} */ (state.version);
              state.version = checkedVersion ?? getVersionAfterUpdate(previousVersion, targetVersion);
            },
          );
        })
        .catch((error) => {
          console.error(error);
          setVersionStateType('update-available');
          notifyError(i18n('cc-addon-info.version.update.error'));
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

    /**
     * @param {'loaded'|AddonAdminStateSaving['type']} type
     * @param {{ name?: string, tags?: string[] }} [changes]
     */
    function updateAdminState(type, changes = {}) {
      updateComponent(
        'adminState',
        /** @param {AddonAdminState} state */
        (state) => {
          Object.assign(state, changes, { type });
        },
      );
    }

    onEvent('cc-addon-name-change', ({ name }) => {
      updateAdminState('updating-name');

      ccApiClient
        .send(new UpdateAddonCommand({ ownerId, addonId, name }), { signal })
        .then(() => {
          newName = name;
          updateAdminState('loaded', { name });
          updateComponent(
            'headerState',
            /** @param {KeycloakDashboardHeaderState} state */
            (state) => {
              if (state.type !== 'loading' && state.type !== 'error') {
                state.name = name;
              }
            },
          );
          notifySuccess(i18n('cc-addon-admin.update-name.success'));
          component.dispatchEvent(new CcAddonNameWasChangedEvent({ id: addonId, name }));
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            updateAdminState('loaded');
            notifyError(i18n('cc-addon-admin.update-name.error'));
          }),
        );
    });

    onEvent('cc-addon-tags-change', ({ tags }) => {
      updateAdminState('updating-tags');

      ccApiClient
        .send(new UpdateTagCommand({ ownerId, addonId, tags }), { signal })
        .then(() => {
          updateAdminState('loaded', { tags });
          notifySuccess(i18n('cc-addon-admin.update-tags.success'));
          component.dispatchEvent(new CcAddonTagsWasChangedEvent({ id: addonId, tags }));
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            updateAdminState('loaded');
            notifyError(i18n('cc-addon-admin.update-tags.error'));
          }),
        );
    });

    onEvent('cc-addon-delete', ({ id, name }) => {
      updateAdminState('deleting');

      ccApiClient
        .send(new DeleteAddonCommand({ ownerId, addonId }), { signal })
        .then(() => {
          updateAdminState('loaded');
          notifySuccess(i18n('cc-addon-admin.delete.success', { name }));
          component.dispatchEvent(new CcAddonWasDeletedEvent({ id, name }));
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            updateAdminState('loaded');
            notifyError(i18n('cc-addon-admin.delete.error', { name }));
          }),
        );
    });
  },
});

/**
 * Deduces the version state from what we knew before the update, when the API could not tell us.
 *
 * @param {AddonVersionStateRequestingUpdate} previousVersion
 * @param {string} installed - The version that has just been installed
 * @returns {AddonVersionState}
 */
function getVersionAfterUpdate({ available, latest }, installed) {
  return formatVersionState({
    installed,
    latest,
    availableVersions: available,
    needUpdate: installed !== latest,
  });
}

/**
 * @param {{ id: string } | null | undefined} networkGroup
 * @returns {AddonCredentialNgEnabled | AddonCredentialNgDisabled}
 */
function formatNetworkGroup(networkGroup) {
  return networkGroup == null ? { status: 'disabled' } : { status: 'enabled', id: networkGroup.id };
}
