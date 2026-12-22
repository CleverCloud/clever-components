import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-elasticsearch-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-elasticsearch-dashboard>',
  component: 'cc-elasticsearch-dashboard',
};

const conf = { component: 'cc-elasticsearch-dashboard' };

/**
 * @import { CcElasticsearchDashboard } from './cc-elasticsearch-dashboard.js'
 * @import { ElasticsearchCredentials, ElasticsearchHeader, ElasticsearchInfo } from './cc-elasticsearch-dashboard.types.js'
 */

/** @type {ElasticsearchHeader} */
const header = {
  id: 'elasticsearch_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-elasticsearch',
  providerName: 'Elastic Stack',
  logoUrl: getAssetUrl('/logos/elastic.svg'),
  zone: ZONE,
  logsUrl: 'https://example.com/logs',
  apmUrl: 'https://kibana-elasticsearch.example.com/app/apm',
  kibanaUrl: 'https://kibana-elasticsearch.example.com/',
};

/** @type {ElasticsearchInfo} */
const info = {
  version: '9.1.2',
  creationDate: '2025-06-15T10:30:00Z',
  planName: 'M',
  planFeatures: [
    { code: 'cpu', type: 'number', value: '2', name: 'vCPUs' },
    { code: 'memory', type: 'bytes', value: '4294967296', name: 'Memory' },
    { code: 'disk-size', type: 'bytes', value: '128849018880', name: 'Disk' },
  ],
  encryption: true,
  grafanaUrl: 'https://grafana.example.com',
  apmAppUrl: 'https://example.com/apps/apm',
  kibanaAppUrl: 'https://example.com/apps/kibana',
};

/** @type {ElasticsearchCredentials} */
const credentials = {
  host: 'elasticsearch.example.com',
  user: 'fake-user',
  password: 'fake-password',
  apm: { user: 'fake-apm-user', password: 'fake-apm-password', token: 'fake-apm-token' },
  kibana: { user: 'fake-kibana-user', password: 'fake-kibana-password' },
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['search', 'production'],
};

/** @type {Partial<CcElasticsearchDashboard>} */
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

export const dataLoadedWithEncryptionDisabled = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, encryption: false } }],
});

export const dataLoadedWithKibanaOnly = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      headerState: { type: 'loaded', ...header, apmUrl: null },
      infoState: { type: 'loaded', ...info, apmAppUrl: null },
      credentialsState: { type: 'loaded', ...credentials, apm: null },
    },
  ],
});

export const dataLoadedWithoutServices = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      headerState: { type: 'loaded', ...header, apmUrl: null, kibanaUrl: null },
      infoState: { type: 'loaded', ...info, apmAppUrl: null, kibanaAppUrl: null },
      credentialsState: { type: 'loaded', ...credentials, apm: null, kibana: null },
    },
  ],
});

export const dataLoadedWithoutGrafana = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, grafanaUrl: null } }],
});

export const dataLoadedWithProductStatus = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'loaded', ...header, productStatus: 'Beta' } }],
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
