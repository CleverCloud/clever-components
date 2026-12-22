import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-metabase-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-metabase-dashboard>',
  component: 'cc-metabase-dashboard',
};

const conf = { component: 'cc-metabase-dashboard' };

/**
 * @import { CcMetabaseDashboard } from './cc-metabase-dashboard.js'
 * @import { MetabaseHeader, MetabaseInfo } from './cc-metabase-dashboard.types.js'
 * @import { AddonVersionStateUpdateAvailable } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {MetabaseHeader} */
const header = {
  id: 'metabase_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-metabase',
  providerName: 'Metabase',
  logoUrl: getAssetUrl('/logos/metabase.svg'),
  zone: ZONE,
  accessUrl: 'https://example.com/metabase',
  logsUrl: 'https://example.com/logs',
  productStatus: 'Discovery',
};

/** @type {MetabaseInfo} */
const info = {
  version: { stateType: 'up-to-date', installed: '0.56.2', latest: '0.56.2' },
  creationDate: '2025-06-15T10:30:00Z',
  grafanaUrl: 'https://grafana.example.com',
  scalabilityUrl: 'https://example.com/scalability',
  javaAppUrl: 'https://example.com/java',
  postgresqlUrl: 'https://example.com/postgresql',
};

/** @type {AddonVersionStateUpdateAvailable} */
const updateAvailable = {
  stateType: 'update-available',
  installed: '0.56.1',
  available: ['0.56.2'],
  latest: '0.56.2',
  changelogLink: 'https://example.com/changelog',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['analytics', 'production'],
};

/** @type {Partial<CcMetabaseDashboard>} */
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

export const dataLoadedWithoutPostgresql = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, postgresqlUrl: null } }],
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
