import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-redis-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-redis-dashboard>',
  component: 'cc-redis-dashboard',
};

const conf = { component: 'cc-redis-dashboard' };

/**
 * @import { CcRedisDashboard } from './cc-redis-dashboard.js'
 * @import { RedisHeader, RedisInfo } from './cc-redis-dashboard.types.js'
 */

/** @type {RedisHeader} */
const header = {
  id: 'redis_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-redis',
  providerName: 'Redis',
  logoUrl: getAssetUrl('/logos/redis.svg'),
  zone: ZONE,
  explorerUrl: 'https://example.com/explorer',
};

/** @type {RedisInfo} */
const info = {
  version: '8.2.1',
  creationDate: '2025-06-15T10:30:00Z',
  planName: 'S',
  planFeatures: [
    { code: 'cpu', type: 'number', value: '1', name: 'vCPUs' },
    { code: 'max-db-size', type: 'bytes', value: '134217728', name: 'Max DB size' },
    { code: 'connection-limit', type: 'number', value: '100', name: 'Max connection limit' },
    { code: 'databases', type: 'number', value: '1', name: 'Databases' },
  ],
  encryption: true,
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['cache', 'production'],
};

/** @type {Partial<CcRedisDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  adminState: { type: 'loaded', ...admin },
};

export const defaultStory = makeStory(conf, { items: [loadedItem] });

export const dataLoadedWithNotice = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      innerHTML:
        '<cc-notice slot="notices" intent="info" heading="Scheduled maintenance" message="Maintenance is planned for this add-on."></cc-notice>',
    },
  ],
});

export const dataLoadedWithEncryptionDisabled = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, encryption: false } }],
});

export const dataLoadedWithoutExplorer = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'loaded', ...header, explorerUrl: null } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const updatingName = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'updating-name', ...admin } }],
});

export const updatingTags = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'updating-tags', ...admin } }],
});

export const deleting = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'deleting', ...admin } }],
});

export const error = makeStory(conf, {
  items: [
    {
      headerState: { type: 'error' },
      infoState: { type: 'error' },
      adminState: { type: 'error' },
    },
  ],
});

export const errorWithHeader = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'error' } }],
});

export const errorWithInfo = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'error' } }],
});

export const errorWithAdmin = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'error' } }],
});
