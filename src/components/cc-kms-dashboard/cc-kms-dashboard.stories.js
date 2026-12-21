import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-kms-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-kms-dashboard>',
  component: 'cc-kms-dashboard',
};

const conf = { component: 'cc-kms-dashboard' };

/**
 * @import { CcKmsDashboard } from './cc-kms-dashboard.js'
 * @import { KmsHeader, KmsInfo } from './cc-kms-dashboard.types.js'
 */

/** @type {KmsHeader} */
const header = {
  id: 'kms_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-kms',
  providerName: 'KMS',
  logoUrl: getAssetUrl('/logos/kms.svg'),
  zone: ZONE,
  productStatus: 'Alpha',
};

/** @type {KmsInfo} */
const info = {
  creationDate: '2025-06-15T10:30:00Z',
  planName: 'BETA',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['security', 'production'],
};

/** @type {Partial<CcKmsDashboard>} */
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

export const dataLoadedWithoutProductStatus = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'loaded', ...header, productStatus: null } }],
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
