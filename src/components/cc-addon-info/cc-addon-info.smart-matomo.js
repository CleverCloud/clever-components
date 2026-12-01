import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { CheckMatomoVersionCommand } from '@clevercloud/client/cc-api-commands/matomo/check-matomo-version-command.js';
import { GetMatomoInfoCommand } from '@clevercloud/client/cc-api-commands/matomo/get-matomo-info-command.js';
import { UpdateMatomoVersionCommand } from '@clevercloud/client/cc-api-commands/matomo/update-matomo-version-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { getAssetUrl } from '../../lib/assets-url.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import { formatVersionState, getGrafanaAppLink } from './cc-addon-info.client.js';
import './cc-addon-info.js';

/**
 * @import { CcAddonInfo } from './cc-addon-info.js'
 * @import { AddonInfoStateLoaded, AddonInfoStateLoading, AddonVersionStateUpdateAvailable, AddonVersionStateRequestingUpdate, LinkedService } from './cc-addon-info.types.js'
 * @import { MatomoInfo } from '@clevercloud/client/cc-api-commands/matomo/matomo.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-addon-info[smart-mode="matomo"]',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    appOverviewUrlPattern: { type: String },
    addonDashboardUrlPattern: { type: String },
    scalabilityUrlPattern: { type: String },
    grafanaLink: { type: Object, optional: true },
    logsUrlPattern: { type: String },
  },
  /** @param {OnContextUpdateArgs<CcAddonInfo>} _ */
  onContextUpdate({ context, onEvent, updateComponent, signal }) {
    const {
      apiConfig,
      ownerId,
      addonId,
      appOverviewUrlPattern,
      addonDashboardUrlPattern,
      scalabilityUrlPattern,
      grafanaLink,
    } = context;
    let logsUrl = '';

    const ccApiClient = getCcApiClientWithOAuth(apiConfig);

    /** @type {AddonInfoStateLoading} */
    const LOADING_STATE = {
      type: 'loading',
      version: {
        stateType: 'up-to-date',
        installed: '0.0.0',
        latest: '0.0.0',
      },
      creationDate: '2025-08-06 15:03:00',
      // if Grafana is totally disabled within the console, do not display a skeleton for grafana link
      openGrafanaLink: grafanaLink != null ? 'https://example.com' : null,
      openScalabilityLink: '/placeholder',
      linkedServices: [
        {
          type: 'app',
          name: 'PHP',
          logoUrl: null,
          link: 'https://example.com',
        },
        {
          type: 'addon',
          name: 'MySQL',
          logoUrl: null,
          link: 'https://example.com',
        },
      ],
    };

    updateComponent('state', LOADING_STATE);
    updateComponent('docLink', {
      text: i18n('cc-addon-info.doc-link.matomo'),
      href: getDocUrl('/addons/matomo'),
    });

    Promise.all([
      ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal }),
      ccApiClient.send(new GetMatomoInfoCommand({ addonId }), { signal }),
      ccApiClient.send(new CheckMatomoVersionCommand({ addonId }), { signal }),
    ])
      .then(async ([addon, operator, versionInfo]) => {
        const phpAppId = operator.resources.entrypoint;
        logsUrl = context.logsUrlPattern.replace(':id', phpAppId);

        const grafanaAppLink = await getGrafanaAppLink({
          grafanaLink,
          ownerId,
          dashboardPath: '/d/runtime/application-runtime',
          appId: phpAppId,
          ccApiClient,
          signal,
        });

        updateComponent('state', {
          type: 'loaded',
          version: formatVersionState(versionInfo),
          creationDate: addon.createdAt,
          openGrafanaLink: grafanaAppLink,
          openScalabilityLink: scalabilityUrlPattern.replace(':id', phpAppId),
          linkedServices: getLinkedServices(operator, { appOverviewUrlPattern, addonDashboardUrlPattern }),
        });
      })
      .catch((error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent('state', { type: 'error' });
        }),
      );

    onEvent('cc-addon-version-change', (targetVersion) => {
      updateComponent(
        'state',
        /** @param {AddonInfoStateLoaded & { version: AddonVersionStateUpdateAvailable | AddonVersionStateRequestingUpdate }} state */
        (state) => {
          state.version = {
            ...state.version,
            stateType: 'requesting-update',
          };
        },
      );

      ccApiClient
        .send(new UpdateMatomoVersionCommand({ addonId, targetVersion }))
        .then((operator) =>
          ccApiClient
            .send(new CheckMatomoVersionCommand({ addonId }))
            .then((versionInfo) => ({ operator, versionInfo })),
        )
        .then(({ operator, versionInfo }) => {
          notifySuccess(
            i18n('cc-addon-info.version.update.success.content', { logsUrl }),
            i18n('cc-addon-info.version.update.success.heading', { version: targetVersion }),
          );
          updateComponent(
            'state',
            /** @param {AddonInfoStateLoaded} state */
            (state) => {
              state.version = formatVersionState(versionInfo);
              // Moving to Matomo 6 or later deletes the Redis add-on of single-instance add-ons
              state.linkedServices = getLinkedServices(operator, { appOverviewUrlPattern, addonDashboardUrlPattern });
            },
          );
        })
        .catch((error) => {
          updateComponent(
            'state',
            /** @param {AddonInfoStateLoaded & { version: AddonVersionStateUpdateAvailable | AddonVersionStateRequestingUpdate }} state */
            (state) => {
              state.version = {
                ...state.version,
                stateType: 'update-available',
              };
            },
          );
          notifyError(i18n('cc-addon-info.version.update.error'));
          console.error(error);
        });
    });
  },
});

/**
 * @param {MatomoInfo} operator
 * @param {{ appOverviewUrlPattern: string, addonDashboardUrlPattern: string }} urlPatterns
 * @returns {Array<LinkedService>}
 */
function getLinkedServices(operator, { appOverviewUrlPattern, addonDashboardUrlPattern }) {
  /** @type {Array<LinkedService>} */
  const linkedServices = [
    {
      type: 'app',
      name: 'PHP',
      logoUrl: getAssetUrl('/logos/php.svg'),
      link: appOverviewUrlPattern.replace(':id', operator.resources.entrypoint),
    },
    {
      type: 'addon',
      name: 'MySQL',
      logoUrl: getAssetUrl('/logos/mysql.svg'),
      link: addonDashboardUrlPattern.replace(':id', operator.resources.mysqlId),
    },
  ];

  // The Redis add-on is optional
  if (operator.resources.redisId != null) {
    linkedServices.push({
      type: 'addon',
      name: 'Redis',
      logoUrl: getAssetUrl('/logos/redis.svg'),
      link: addonDashboardUrlPattern.replace(':id', operator.resources.redisId),
    });
  }

  return linkedServices;
}
