import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-postgresql-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-postgresql-dashboard>',
  component: 'cc-postgresql-dashboard',
};

const conf = { component: 'cc-postgresql-dashboard' };

/**
 * @import { CcPostgresqlDashboard } from './cc-postgresql-dashboard.js'
 * @import { PostgresqlHeader, PostgresqlInfo } from './cc-postgresql-dashboard.types.js'
 */

/** @type {PostgresqlHeader} */
const header = {
  id: 'postgresql_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-postgresql',
  providerName: 'PostgreSQL',
  logoUrl: getAssetUrl('/logos/pgsql.svg'),
  zone: ZONE,
};

/** @type {PostgresqlInfo} */
const info = {
  version: '17.6',
  creationDate: '2025-06-15T10:30:00Z',
  planName: 'XS Small Space',
  planFeatures: [
    { code: 'cpu', type: 'number', value: '1', name: 'vCPUs' },
    { code: 'memory', type: 'bytes', value: '1073741824', name: 'Memory' },
    { code: 'connection-limit', type: 'number', value: '75', name: 'Max connection limit' },
    { code: 'max-db-size', type: 'bytes', value: '5368709120', name: 'Max DB size' },
  ],
  encryption: true,
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['database', 'production'],
};

/** @type {Partial<CcPostgresqlDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  adminState: { type: 'loaded', ...admin },
  supportUrl: 'https://example.com/support',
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

export const dataLoadedWithoutCpuAndMemory = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        planName: 'DEV',
        planFeatures: info.planFeatures.filter(({ code }) => code !== 'cpu' && code !== 'memory'),
        encryption: false,
      },
    },
  ],
});

export const dataLoadedWithoutSupportUrl = makeStory(conf, {
  items: [{ ...loadedItem, supportUrl: null }],
});

export const skeleton = makeStory(conf, { items: [{ supportUrl: loadedItem.supportUrl }] });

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
      supportUrl: loadedItem.supportUrl,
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
