import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-materia-kv-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-materia-kv-dashboard>',
  component: 'cc-materia-kv-dashboard',
};

const conf = { component: 'cc-materia-kv-dashboard' };

/**
 * @import { CcMateriaKvDashboard } from './cc-materia-kv-dashboard.js'
 * @import { MateriaKvCredentials, MateriaKvHeader, MateriaKvInfo } from './cc-materia-kv-dashboard.types.js'
 */

/** @type {MateriaKvHeader} */
const header = {
  id: 'kv_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-materia-kv',
  providerName: 'Materia KV',
  logoUrl: getAssetUrl('/logos/materia-db-kv.png'),
  zone: ZONE,
  explorerUrl: 'https://example.com/explorer',
  productStatus: 'Beta',
};

/** @type {MateriaKvInfo} */
const info = {
  creationDate: '2025-06-15T10:30:00Z',
};

/** @type {MateriaKvCredentials} */
const credentials = {
  host: 'materia-kv.example.com',
  port: 6379,
  token: 'fake-token',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['cache', 'production'],
};

/** @type {Partial<CcMateriaKvDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  credentialsState: { type: 'loaded', ...credentials },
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
