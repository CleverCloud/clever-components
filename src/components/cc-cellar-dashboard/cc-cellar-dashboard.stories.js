import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-cellar-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-cellar-dashboard>',
  component: 'cc-cellar-dashboard',
};

const conf = { component: 'cc-cellar-dashboard' };

/**
 * @import { CcCellarDashboard } from './cc-cellar-dashboard.js'
 * @import { CellarCredentials, CellarHeader, CellarInfo } from './cc-cellar-dashboard.types.js'
 */

/** @type {CellarHeader} */
const header = {
  id: 'cellar_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-cellar',
  providerName: 'Cellar S3 storage',
  logoUrl: getAssetUrl('/logos/cellar.svg'),
  zone: ZONE,
  explorerUrl: 'https://example.com/explorer',
};

/** @type {CellarInfo} */
const info = {
  creationDate: '2025-06-15T10:30:00Z',
  bucketCount: 12,
  objectCount: 97332478,
  inboundTraffic: 10737418240,
  outboundTraffic: 5368709120,
  usedSpace: 549755813888,
};

/** @type {CellarCredentials} */
const credentials = {
  host: 'cellar.example.com',
  keyId: 'FAKE_KEY_ID',
  keySecret: 'fake-key-secret',
  configFileUrl: 'https://example.com/s3cfg',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['storage', 'production'],
};

/** @type {Partial<CcCellarDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  credentialsState: { type: 'loaded', ...credentials },
  adminState: { type: 'loaded', ...admin },
};

export const defaultStory = makeStory(conf, { items: [loadedItem] });

export const dataLoadedWithEmptyStorage = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        creationDate: info.creationDate,
        bucketCount: 0,
        objectCount: 0,
        inboundTraffic: 0,
        outboundTraffic: 0,
        usedSpace: 0,
      },
    },
  ],
});

export const dataLoadedWithNotice = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      innerHTML:
        '<cc-notice slot="notices" intent="info" heading="Scheduled maintenance" message="Maintenance is planned for this add-on."></cc-notice>',
    },
  ],
});

export const dataLoadedWithoutExplorer = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'loaded', ...header, explorerUrl: null } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const renewingSecret = makeStory(conf, {
  items: [{ ...loadedItem, credentialsState: { type: 'renewing', ...credentials } }],
});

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
      credentialsState: { type: 'error' },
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

export const errorWithCredentials = makeStory(conf, {
  items: [{ ...loadedItem, credentialsState: { type: 'error' } }],
});

export const errorWithAdmin = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'error' } }],
});
