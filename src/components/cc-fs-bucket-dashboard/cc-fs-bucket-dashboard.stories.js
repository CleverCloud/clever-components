import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-fs-bucket-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-fs-bucket-dashboard>',
  component: 'cc-fs-bucket-dashboard',
};

const conf = { component: 'cc-fs-bucket-dashboard' };

/**
 * @import { CcFsBucketDashboard } from './cc-fs-bucket-dashboard.js'
 * @import { FsBucketHeader, FsBucketInfo } from './cc-fs-bucket-dashboard.types.js'
 */

/** @type {FsBucketHeader} */
const header = {
  id: 'bucket_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-fs-bucket',
  providerName: 'FS Buckets',
  logoUrl: getAssetUrl('/logos/fsbucket.svg'),
  zone: ZONE,
};

/** @type {FsBucketInfo} */
const info = {
  creationDate: '2025-06-15T10:30:00Z',
  planName: 'Basic',
  mounts: 'Unlimited',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['storage', 'production'],
};

/** @type {Partial<CcFsBucketDashboard>} */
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

export const dataLoadedWithFtpApp = makeStory(conf, {
  items: [{ ...loadedItem, ftpAppUrl: 'https://example.com/my-php-app' }],
});

export const dataLoadedWithoutMounts = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, mounts: null } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const skeletonWithFtpApp = makeStory(conf, {
  items: [{ ftpAppUrl: 'https://example.com/my-php-app' }],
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
