import { DeleteKubernetesClusterCommand } from '@clevercloud/client/cc-api-commands/kubernetes/delete-kubernetes-cluster-command.js';
import { GetKubernetesClusterCommand } from '@clevercloud/client/cc-api-commands/kubernetes/get-kubernetes-cluster-command.js';
import { GetKubernetesKubeconfigPresignedUrlCommand } from '@clevercloud/client/cc-api-commands/kubernetes/get-kubernetes-kubeconfig-presigned-url-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { notify, notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import { CcKubernetesClusterWasDeletedEvent } from './cc-kubernetes-dashboard.events.js';
import './cc-kubernetes-dashboard.js';

/**
 * @import { KubernetesClusterStatus } from '@clevercloud/client/cc-api-commands/kubernetes/kubernetes.types.js'
 * @import { Zone } from '@clevercloud/client/cc-api-commands/zone/zone.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 * @import { DeploymentStatus } from '../cc-addon-header/cc-addon-header.types.js'
 * @import { CcKubernetesDashboard } from './cc-kubernetes-dashboard.js'
 */

const FIFTY_MINUTES = 50 * 60 * 1000;

/**
 * Clusters run in Paris. The cluster response does not include zone details.
 * @type {Zone}
 */
const DEFAULT_ZONE = {
  id: 'aad32a21-24f8-40b3-a750-baab218d927b',
  name: 'par',
  country: 'France',
  countryCode: 'FR',
  city: 'Paris',
  displayName: null,
  lat: 48.8566,
  lon: 2.3522,
  outboundIps: [],
  tags: ['for:applications', 'for:par-only', 'infra:clever-cloud'],
};

/**
 * The API can return reconciliation and dependency statuses not yet listed by the client.
 * @typedef {Exclude<KubernetesClusterStatus, 'TO_DELETE' | 'DELETING' | 'DELETED'>
 *   | 'TO_RECONCILE' | 'RECONCILING' | 'WAITING_ON_DEPENDENCY'} DisplayableClusterStatus
 */

/** @type {Record<DisplayableClusterStatus, DeploymentStatus>} */
const DEPLOYMENT_STATUS_BY_CLUSTER_STATUS = {
  TO_DEPLOY: 'deploying',
  DEPLOYING: 'deploying',
  WAITING_ON_DEPENDENCY: 'deploying',
  TO_REDEPLOY: 'redeploying',
  REDEPLOYING: 'redeploying',
  TO_UPGRADE: 'updating',
  UPDATING: 'updating',
  TO_RECONCILE: 'reconciling',
  RECONCILING: 'reconciling',
  ACTIVE: 'active',
  FAILED: 'failed',
};

defineSmartComponent({
  selector: 'cc-kubernetes-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    kubernetesId: { type: String },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcKubernetesDashboard>} args */
  async onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, kubernetesId, productStatus } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    const params = { ownerId, clusterId: kubernetesId };

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('dangerZoneState', { type: 'loading' });

    let cluster;
    try {
      cluster = await ccApiClient.send(new GetKubernetesClusterCommand(params), { signal });
    } catch (error) {
      unlessAborted(signal, error, () => {
        console.error(error);
        notifyError(i18n('cc-addon-header.error'));
        updateComponent('headerState', { type: 'error' });
        updateComponent('infoState', { type: 'error' });
        updateComponent('dangerZoneState', { type: 'error' });
      });
      return;
    }
    if (signal.aborted) {
      return;
    }

    const { id, name, status, version, createdAt } = cluster;
    updateComponent(
      'infoState',
      status === 'DELETED' ? { type: 'error' } : { type: 'loaded', version, creationDate: createdAt },
    );
    if (status === 'DELETED' || status === 'DELETING' || status === 'TO_DELETE') {
      notifyError(i18n('cc-addon-header.error'));
      updateComponent('headerState', { type: 'error' });
      updateComponent('dangerZoneState', { type: 'error' });
      return;
    }
    updateComponent('dangerZoneState', { type: 'loaded', id, name });

    const deleted = new AbortController();
    const configSignal = AbortSignal.any([signal, deleted.signal]);
    onEvent('cc-kubernetes-cluster-delete', async (clusterId) => {
      const state = component.dangerZoneState;
      if (state.type !== 'loaded' || clusterId !== state.id || clusterId !== kubernetesId) {
        return;
      }

      updateComponent('dangerZoneState', { ...state, type: 'deleting' });
      try {
        await ccApiClient.send(new DeleteKubernetesClusterCommand(params), { signal });
      } catch (error) {
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent('dangerZoneState', state);
          notifyError(i18n('cc-kubernetes-dashboard.delete.error'));
        });
        return;
      }

      if (!signal.aborted) {
        deleted.abort();
        updateComponent('dangerZoneState', { type: 'deleted' });
        notifySuccess(i18n('cc-kubernetes-dashboard.delete.success', { name: state.name }));
        component.dispatchEvent(new CcKubernetesClusterWasDeletedEvent(clusterId));
      }
    });

    const deploymentStatus = DEPLOYMENT_STATUS_BY_CLUSTER_STATUS[status] ?? 'unknown';
    async function refreshKubeconfig() {
      const { url } = await ccApiClient.send(new GetKubernetesKubeconfigPresignedUrlCommand(params), {
        signal: configSignal,
      });
      if (!configSignal.aborted) {
        updateComponent('headerState', {
          type: 'loaded',
          id,
          name,
          zone: DEFAULT_ZONE,
          productStatus,
          deploymentStatus,
          kubeconfigUrl: url,
        });
      }
    }

    try {
      await refreshKubeconfig();
    } catch (error) {
      unlessAborted(configSignal, error, () => {
        console.error(error);
        notifyError(i18n('cc-addon-header.error'));
        updateComponent('headerState', { type: 'error' });
      });
      return;
    }
    if (configSignal.aborted) {
      return;
    }
    const interval = setInterval(() => {
      refreshKubeconfig().catch((error) =>
        unlessAborted(configSignal, error, () => {
          console.error(error);
          notify({
            intent: 'danger',
            message: i18n('cc-addon-header.error.fetch-kubeconfig'),
            options: { timeout: 0, closeable: true },
          });
          updateComponent('headerState', { type: 'error' });
        }),
      );
    }, FIFTY_MINUTES);
    configSignal.addEventListener('abort', () => clearInterval(interval), { once: true });
  },
});
