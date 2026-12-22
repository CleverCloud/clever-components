import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-pulsar-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-pulsar-dashboard>',
  component: 'cc-pulsar-dashboard',
};

const conf = { component: 'cc-pulsar-dashboard' };

/**
 * @import { CcPulsarDashboard } from './cc-pulsar-dashboard.js'
 * @import { PulsarCredentials, PulsarHeader, PulsarInfo } from './cc-pulsar-dashboard.types.js'
 */

/** @type {PulsarHeader} */
const header = {
  id: 'pulsar_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-pulsar',
  providerName: 'Pulsar',
  logoUrl: getAssetUrl('/logos/pulsar.svg'),
  zone: ZONE,
  productStatus: 'Beta',
};

/** @type {PulsarInfo} */
const info = {
  version: '4.0.6',
  creationDate: '2025-06-15T10:30:00Z',
};

/** @type {PulsarCredentials} */
const credentials = {
  apiUrl: 'https://pulsar.example.com:443',
  cliUrl: 'pulsar+ssl://pulsar.example.com:6651',
  tenantNamespace: 'orga_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX/pulsar_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  token: 'fake-token',
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['messaging', 'production'],
};

/** @type {Partial<CcPulsarDashboard>} */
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
