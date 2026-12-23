import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import './cc-kubernetes-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-kubernetes-dashboard>',
  component: 'cc-kubernetes-dashboard',
};

const conf = { component: 'cc-kubernetes-dashboard' };

/**
 * @import { CcKubernetesDashboard } from './cc-kubernetes-dashboard.js'
 * @import { KubernetesDashboardHeaderStateLoaded } from './cc-kubernetes-dashboard.types.js'
 */

const cluster = { id: 'kubernetes_XXXXXXXXXXXXXXXXXXXXXXXXXX', name: 'my-kubernetes' };

/** @type {KubernetesDashboardHeaderStateLoaded} */
const headerState = {
  type: 'loaded',
  ...cluster,
  zone: ZONE,
  productStatus: 'Beta',
  deploymentStatus: 'active',
  kubeconfigUrl: 'https://example.com/kubeconfig.yaml',
};

/** @type {Partial<CcKubernetesDashboard>} */
const loadedItem = {
  headerState,
  infoState: { type: 'loaded', version: '1.33.4', creationDate: '2025-08-06T15:03:00Z' },
  dangerZoneState: { type: 'loaded', ...cluster },
};

export const defaultStory = makeStory(conf, { items: [loadedItem] });

export const dataLoadedWithDeploying = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { ...headerState, deploymentStatus: 'deploying' } }],
});

export const dataLoadedWithoutProductStatus = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { ...headerState, productStatus: undefined } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const dataLoadedWithDeleteConfirmation = makeStory(conf, {
  items: [loadedItem],
  onUpdateComplete: (component) =>
    component.shadowRoot.querySelector('cc-button[danger]').shadowRoot.querySelector('button').click(),
});

export const deleting = makeStory(conf, {
  items: [{ ...loadedItem, dangerZoneState: { type: 'deleting', ...cluster } }],
});

export const error = makeStory(conf, {
  items: [{ headerState: { type: 'error' }, infoState: { type: 'error' }, dangerZoneState: { type: 'error' } }],
});

export const errorWithHeader = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'error' } }],
});

export const errorWithInfo = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'error' } }],
});

export const errorWithDangerZone = makeStory(conf, {
  items: [{ ...loadedItem, dangerZoneState: { type: 'error' } }],
});
