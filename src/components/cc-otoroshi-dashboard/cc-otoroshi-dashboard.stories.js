import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-otoroshi-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-otoroshi-dashboard>',
  component: 'cc-otoroshi-dashboard',
};

const conf = { component: 'cc-otoroshi-dashboard' };

/**
 * @import { CcOtoroshiDashboard } from './cc-otoroshi-dashboard.js'
 * @import { OtoroshiCredentials, OtoroshiHeader, OtoroshiInfo } from './cc-otoroshi-dashboard.types.js'
 * @import { AddonVersionStateUpdateAvailable } from '../cc-addon-info/cc-addon-info.types.js'
 */

/** @type {OtoroshiHeader} */
const header = {
  id: 'otoroshi_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-otoroshi',
  providerName: 'Otoroshi with LLM',
  logoUrl: getAssetUrl('/logos/otoroshi.svg'),
  zone: ZONE,
  accessUrl: 'https://example.com/otoroshi',
  logsUrl: 'https://example.com/logs',
  productStatus: 'Discovery',
};

/** @type {OtoroshiInfo} */
const info = {
  version: { stateType: 'up-to-date', installed: '17.3.2', latest: '17.3.2' },
  creationDate: '2025-06-15T10:30:00Z',
  grafanaUrl: 'https://grafana.example.com',
  scalabilityUrl: 'https://example.com/scalability',
  javaAppUrl: 'https://example.com/java',
  redisUrl: 'https://example.com/redis',
  cellarUrl: null,
  pulsarUrl: null,
  elasticsearchUrl: null,
  postgresqlUrl: null,
};

/** @type {AddonVersionStateUpdateAvailable} */
const updateAvailable = {
  stateType: 'update-available',
  installed: '17.3.1',
  available: ['17.3.2'],
  latest: '17.3.2',
  changelogLink: 'https://example.com/changelog',
};

/** @type {OtoroshiCredentials} */
const credentials = {
  initialUser: 'admin@example.com',
  initialPassword: 'initial-password-value',
  apiUser: 'admin-api-user',
  apiSecret: 'admin-api-secret',
  apiUrl: 'https://example.com/otoroshi/api',
  swaggerUrl: 'https://example.com/otoroshi/swagger',
  networkGroup: { status: 'disabled' },
};

const networkGroupId = 'ng_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX';
const admin = { id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX', name: header.name, tags: ['gateway', 'production'] };

/** @type {Partial<CcOtoroshiDashboard>} */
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

export const dataLoadedWithOptionalAddons = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        cellarUrl: 'https://example.com/cellar',
        pulsarUrl: 'https://example.com/pulsar',
      },
    },
  ],
});

export const dataLoadedWithUpdateAvailable = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, version: updateAvailable } }],
});

export const dataLoadedWithNetworkGroupEnabled = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      credentialsState: { type: 'loaded', ...credentials, networkGroup: { status: 'enabled', id: networkGroupId } },
    },
  ],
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

export const waitingWithNetworkGroupEnabling = makeStory(conf, {
  items: [
    { ...loadedItem, credentialsState: { type: 'loaded', ...credentials, networkGroup: { status: 'enabling' } } },
  ],
});

export const waitingWithNetworkGroupDisabling = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      credentialsState: { type: 'loaded', ...credentials, networkGroup: { status: 'disabling', id: networkGroupId } },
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
