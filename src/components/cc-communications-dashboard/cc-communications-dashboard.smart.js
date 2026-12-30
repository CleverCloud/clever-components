import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetEnvironmentCommand } from '@clevercloud/client/cc-api-commands/environment/get-environment-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import {
  GetCommunicationCampaignsCommand,
  GetCommunicationCommand,
  GetCommunicationUsageCommand,
} from './cc-communications-dashboard.commands.js';
import './cc-communications-dashboard.js';

/**
 * @import { CcCommunicationsDashboard } from './cc-communications-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 * @import { CommunicationCampaignsResponse, CommunicationUsageResponse } from './cc-communications-dashboard.types.js'
 * @import { CommunicationsCampaign } from '../cc-communications-campaigns/cc-communications-campaigns.types.js'
 * @import { CommunicationsUsage, CommunicationsUsagePeriod } from '../cc-communications-usage/cc-communications-usage.types.js'
 */

const TOKEN_ENV_VAR_NAME = 'COMMUNICATION_TOKEN';

/** @type {Array<CommunicationsUsagePeriod>} */
const USAGE_PERIODS = ['day', 'week', 'month'];
const DEFAULT_USAGE_PERIOD = 'day';

/**
 * @param {CommunicationUsageResponse} response
 * @returns {CommunicationsUsage}
 */
function toUsage({ period, from, to, quotas, channels, buckets }) {
  return { period, from, to, quotas, channels, buckets };
}

/**
 * @param {CommunicationCampaignsResponse['items'][number]} item
 * @returns {CommunicationsCampaign}
 */
function toCampaign({ id, templateKey, category, channels, state, createdAt, messages }) {
  return { id, templateKey, category, channels, state, createdAt, messages };
}

defineSmartComponent({
  selector: 'cc-communications-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcCommunicationsDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, productStatus } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('credentialsState', { type: 'loading' });
    updateComponent('channelsState', { type: 'loading' });
    updateComponent('usageState', { type: 'loading', period: DEFAULT_USAGE_PERIOD });
    updateComponent('campaignsState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    // The id of the communication resource is the `realId` of the add-on
    const communicationIdPromise = addonPromise.then((addon) => addon.realId);
    const communicationPromise = communicationIdPromise.then((communicationId) =>
      ccApiClient.send(new GetCommunicationCommand({ ownerId, communicationId }), { signal }),
    );
    // The token is not part of the communication response: it is read from the environment variables of the add-on
    const tokenPromise = communicationPromise.then(async ({ tokenIssued }) => {
      if (!tokenIssued) {
        return null;
      }
      const { environment } = await ccApiClient.send(new GetEnvironmentCommand({ ownerId, addonId }), { signal });
      return environment.find(({ name }) => name === TOKEN_ENV_VAR_NAME)?.value ?? null;
    });

    function setupUsage() {
      /** @type {CommunicationsUsage|null} The usage currently displayed, kept while another period loads. */
      let displayedUsage = null;
      /** @type {AbortController|null} */
      let requestController = null;
      // Aborting is not enough to ignore a stale answer (a response may already be in flight),
      // so each request also remembers its rank and only the last one is allowed to update the component
      let lastRequestRank = 0;

      /** @param {CommunicationsUsagePeriod} period */
      function loadUsage(period) {
        requestController?.abort();
        const controller = new AbortController();
        requestController = controller;
        signal.addEventListener('abort', () => controller.abort(), { once: true });
        const rank = ++lastRequestRank;

        // Keep the previous figures visible while the new ones load
        updateComponent(
          'usageState',
          displayedUsage != null ? { type: 'reloading', period, usage: displayedUsage } : { type: 'loading', period },
        );

        communicationIdPromise
          .then((communicationId) =>
            ccApiClient.send(new GetCommunicationUsageCommand({ ownerId, communicationId, period }), {
              signal: controller.signal,
            }),
          )
          .then((response) => {
            if (rank !== lastRequestRank) {
              return;
            }
            displayedUsage = toUsage(response);
            updateComponent('usageState', { type: 'loaded', period, usage: displayedUsage });
          })
          .catch((error) => {
            if (rank !== lastRequestRank) {
              return;
            }
            unlessAborted(signal, error, () => {
              console.error(error);
              displayedUsage = null;
              updateComponent('usageState', { type: 'error', period });
            });
          });
      }

      loadUsage(DEFAULT_USAGE_PERIOD);

      onEvent('cc-communications-usage-period-change', (period) => {
        if (USAGE_PERIODS.includes(period)) {
          loadUsage(period);
        }
      });
    }

    function setupCampaigns() {
      /** @type {Array<CommunicationsCampaign>} */
      let campaigns = [];
      /** @type {string|null} */
      let nextCursor = null;
      let loadingMore = false;

      communicationIdPromise
        .then((communicationId) =>
          ccApiClient.send(new GetCommunicationCampaignsCommand({ ownerId, communicationId }), { signal }),
        )
        .then((page) => {
          campaigns = page.items.map(toCampaign);
          nextCursor = page.nextCursor;
          updateComponent('campaignsState', { type: 'loaded', campaigns, hasMore: nextCursor != null });
        })
        .catch(onLoadingError('campaignsState'));

      onEvent('cc-communications-campaigns-load-more', async () => {
        // Nothing to load yet, nothing left to load, or the previous page is still on its way
        if (nextCursor == null || loadingMore) {
          return;
        }
        loadingMore = true;
        updateComponent('campaignsState', { type: 'loading-more', campaigns, hasMore: true });

        try {
          const communicationId = await communicationIdPromise;
          const page = await ccApiClient.send(
            new GetCommunicationCampaignsCommand({ ownerId, communicationId, cursor: nextCursor }),
            { signal },
          );
          campaigns = [...campaigns, ...page.items.map(toCampaign)];
          nextCursor = page.nextCursor;
          updateComponent('campaignsState', { type: 'loaded', campaigns, hasMore: nextCursor != null });
        } catch (error) {
          unlessAborted(signal, error, () => {
            console.error(error);
            // The campaigns already loaded stay displayed and the same page can be asked again
            updateComponent('campaignsState', { type: 'load-more-error', campaigns, hasMore: true });
          });
        } finally {
          loadingMore = false;
        }
      });
    }

    /**
     * @param {'headerState' | 'infoState' | 'credentialsState' | 'channelsState' | 'campaignsState'} stateName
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

    communicationPromise
      .then((communication) => {
        updateComponent('infoState', {
          type: 'loaded',
          creationDate: communication.createdAt,
          status: communication.status === 'SUSPENDED' ? 'suspended' : 'active',
          product: communication.productName ?? communication.product,
        });
        updateComponent('channelsState', {
          type: 'loaded',
          channels: communication.channels.map(({ channel, available, usedByProduct }) => ({
            code: channel,
            available,
            usedByProduct,
          })),
        });
      })
      .catch((error) => {
        onLoadingError('infoState')(error);
        onLoadingError('channelsState')(error);
      });

    Promise.all([communicationPromise, tokenPromise])
      .then(([communication, token]) => {
        updateComponent('credentialsState', {
          type: 'loaded',
          resourceId: communication.id,
          apiUrl: communication.apiUrl,
          token,
        });
      })
      .catch(onLoadingError('credentialsState'));

    // The usage and the campaigns are loaded apart from the rest: the routes may be missing on some deployments,
    // and a failure must only show in their own block
    setupUsage();
    setupCampaigns();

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
