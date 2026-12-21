import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-matomo-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-matomo-dashboard>',
  component: 'cc-matomo-dashboard',
};

const conf = { component: 'cc-matomo-dashboard' };

/**
 * @import { CcMatomoDashboard } from './cc-matomo-dashboard.js'
 * @import { MatomoHeader, MatomoInfo } from './cc-matomo-dashboard.types.js'
 * @import { AddonVersionStateUpdateAvailable } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {MatomoHeader} */
const header = {
  id: 'matomo_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-matomo',
  providerName: 'Matomo Analytics',
  logoUrl: getAssetUrl('/logos/matomo.svg'),
  zone: ZONE,
  accessUrl: 'https://example.com/matomo',
  logsUrl: 'https://example.com/logs',
  productStatus: 'Discovery',
};

/** @type {MatomoInfo} */
const info = {
  version: { stateType: 'up-to-date', installed: '5.3.0', latest: '5.3.0' },
  creationDate: '2025-06-15T10:30:00Z',
  grafanaUrl: 'https://grafana.example.com',
  scalabilityUrl: 'https://example.com/scalability',
  phpAppUrl: 'https://example.com/php',
  mysqlUrl: 'https://example.com/mysql',
  redisUrl: 'https://example.com/redis',
  materiaKvUrl: null,
};

/** @type {AddonVersionStateUpdateAvailable} */
const updateAvailable = {
  stateType: 'update-available',
  installed: '5.2.2',
  available: ['5.3.0'],
  latest: '5.3.0',
  changelogLink: 'https://example.com/changelog',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['analytics', 'production'],
};

/** @type {Partial<CcMatomoDashboard>} */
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

export const dataLoadedWithoutGrafana = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, grafanaUrl: null } }],
});

export const dataLoadedWithoutRedis = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, redisUrl: null } }],
});

export const dataLoadedWithMateriaKv = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: { type: 'loaded', ...info, redisUrl: null, materiaKvUrl: 'https://example.com/materia-kv' },
    },
  ],
});

export const dataLoadedWithUpdateAvailable = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, version: updateAvailable } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const waitingWithRestarting = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'restarting', ...header } }],
});

export const waitingWithRebuilding = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'rebuilding', ...header } }],
});

export const updatingVersion = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: { type: 'loaded', ...info, version: { ...updateAvailable, stateType: 'requesting-update' } },
    },
  ],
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
