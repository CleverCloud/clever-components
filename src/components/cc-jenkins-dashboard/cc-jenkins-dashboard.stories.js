import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-jenkins-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-jenkins-dashboard>',
  component: 'cc-jenkins-dashboard',
};

const conf = { component: 'cc-jenkins-dashboard' };

/**
 * @import { CcJenkinsDashboard } from './cc-jenkins-dashboard.js'
 * @import { JenkinsHeader, JenkinsInfo } from './cc-jenkins-dashboard.types.js'
 */

/** @type {JenkinsHeader} */
const header = {
  id: 'jenkins_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-jenkins',
  providerName: 'Jenkins',
  logoUrl: getAssetUrl('/logos/jenkins.svg'),
  zone: ZONE,
  accessUrl: 'https://example.com/jenkins',
  logsUrl: 'https://example.com/logs',
};

/** @type {JenkinsInfo} */
const info = {
  version: '2.516.1',
  creationDate: '2025-06-15T10:30:00Z',
  planName: 'XS',
  planFeatures: [
    { code: 'cpu', type: 'number', value: '1', name: 'vCPUs' },
    { code: 'memory', type: 'bytes', value: '2147483648', name: 'Memory' },
    { code: 'disk-size', type: 'bytes', value: '21474836480', name: 'Disk' },
  ],
  encryption: true,
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['ci', 'production'],
};

/** @type {Partial<CcJenkinsDashboard>} */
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
