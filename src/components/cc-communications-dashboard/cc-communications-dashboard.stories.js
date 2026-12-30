import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-communications-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-communications-dashboard>',
  component: 'cc-communications-dashboard',
};

const conf = { component: 'cc-communications-dashboard' };

/**
 * @import { CcCommunicationsDashboard } from './cc-communications-dashboard.js'
 * @import { CommunicationsChannel, CommunicationsCredentials, CommunicationsHeader, CommunicationsInfo } from './cc-communications-dashboard.types.js'
 */

/** @type {CommunicationsHeader} */
const header = {
  id: 'communication_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-communications',
  providerName: 'Communications',
  logoUrl: getAssetUrl('/logos/communications.svg'),
  zone: ZONE,
  productStatus: 'Beta',
};

/** @type {CommunicationsInfo} */
const info = {
  creationDate: '2025-06-15T10:30:00Z',
  status: 'active',
  product: 'Pulsar',
};

/** @type {CommunicationsCredentials} */
const credentials = {
  resourceId: 'communication_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  apiUrl:
    'https://api.clever-cloud.com/tenants/orga_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX/communications/communication_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  token: 'fake-token',
};

/** @type {Array<CommunicationsChannel>} */
const channels = [
  { code: 'email', available: true, usedByProduct: true },
  { code: 'webhook', available: true, usedByProduct: false },
  { code: 'chat', available: true, usedByProduct: true },
  { code: 'console_notification', available: true, usedByProduct: true },
  { code: 'notice', available: true, usedByProduct: false },
];

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['communications', 'production'],
};

/** @type {Partial<CcCommunicationsDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  credentialsState: { type: 'loaded', ...credentials },
  channelsState: { type: 'loaded', channels },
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

export const dataLoadedWithSomeChannelsUnavailable = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      channelsState: {
        type: 'loaded',
        channels: [
          { code: 'email', available: true, usedByProduct: true },
          { code: 'webhook', available: false, usedByProduct: true },
          { code: 'chat', available: false, usedByProduct: false },
          { code: 'console_notification', available: true, usedByProduct: true },
          { code: 'notice', available: true, usedByProduct: false },
        ],
      },
    },
  ],
});

export const dataLoadedWithoutProduct = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: { type: 'loaded', ...info, product: null },
      channelsState: {
        type: 'loaded',
        channels: channels.map((channel) => ({ ...channel, usedByProduct: null })),
      },
    },
  ],
});

export const dataLoadedWithSuspended = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, status: 'suspended' } }],
});

export const dataLoadedWithoutToken = makeStory(conf, {
  items: [{ ...loadedItem, credentialsState: { type: 'loaded', ...credentials, token: null } }],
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
      channelsState: { type: 'error' },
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

export const errorWithChannels = makeStory(conf, {
  items: [{ ...loadedItem, channelsState: { type: 'error' } }],
});

export const errorWithAdmin = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'error' } }],
});
