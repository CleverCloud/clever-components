import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-mysql-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-mysql-dashboard>',
  component: 'cc-mysql-dashboard',
};

const conf = { component: 'cc-mysql-dashboard' };

/**
 * @import { CcMysqlDashboard } from './cc-mysql-dashboard.js'
 * @import { MysqlHeader, MysqlInfo } from './cc-mysql-dashboard.types.js'
 */

/** @type {MysqlHeader} */
const header = {
  id: 'mysql_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-mysql',
  providerName: 'MySQL',
  logoUrl: getAssetUrl('/logos/mysql.svg'),
  zone: ZONE,
};

/** @type {MysqlInfo} */
const info = {
  version: '8.0.44',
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

/** @type {Partial<CcMysqlDashboard>} */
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
