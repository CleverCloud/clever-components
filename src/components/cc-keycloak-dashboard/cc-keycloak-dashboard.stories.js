import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory, storyWait } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-keycloak-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-keycloak-dashboard>',
  component: 'cc-keycloak-dashboard',
};

const conf = {
  component: 'cc-keycloak-dashboard',
};

/**
 * @import { CcKeycloakDashboard } from './cc-keycloak-dashboard.js'
 * @import { KeycloakCredentials, KeycloakHeader, KeycloakInfo } from './cc-keycloak-dashboard.types.js'
 */

/** @type {KeycloakHeader} */
const header = {
  id: 'keycloak_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-keycloak',
  providerName: 'Keycloak',
  logoUrl: 'https://cc-keycloak.cellar-c2.services.clever-cloud.com/keycloak_logo.svg',
  zone: ZONE,
  accessUrl: 'https://example.com/keycloak',
  logsUrl: 'https://example.com/logs',
  productStatus: 'Tech Preview',
};

/** @type {KeycloakInfo} */
const info = {
  version: {
    type: 'up-to-date',
    installed: '26.3.0',
    latest: '26.3.0',
  },
  creationDate: '2025-06-15T10:30:00Z',
  grafanaUrl: 'https://grafana.example.com',
  monthlyActiveUsers: 1234,
  javaAppUrl: 'https://example.com/java',
  postgresqlUrl: 'https://example.com/postgresql',
  fsBucketUrl: 'https://example.com/fs-bucket',
};

/** @type {KeycloakCredentials} */
const credentials = {
  initialUser: 'admin',
  initialPassword: 'initial-password-value',
  networkGroup: { status: 'disabled' },
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['auth', 'production'],
};

/** @type {Partial<CcKeycloakDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  credentialsState: { type: 'loaded', ...credentials },
  adminState: { type: 'loaded', ...admin },
};

/** @type {Partial<CcKeycloakDashboard>} */
const loadingItem = {
  headerState: { type: 'loading' },
  infoState: { type: 'loading' },
  credentialsState: { type: 'loading' },
  adminState: { type: 'loading' },
};

export const defaultStory = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [loadedItem],
});

export const dataLoadedWithNotice = makeStory(conf, {
  /** @type {Array<Partial<CcKeycloakDashboard>>} */
  items: [
    {
      ...loadedItem,
      innerHTML: `<cc-notice slot="notices" intent="info" heading="Scheduled maintenance" message="A maintenance is planned on this add-on."></cc-notice>`,
    },
  ],
});

export const dataLoadedWithUpdateAvailable = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        version: {
          type: 'update-available',
          installed: '26.2.5',
          available: ['26.3.0', '26.2.6'],
          latest: '26.3.0',
          changelogLink: 'https://example.com/changelog',
        },
      },
    },
  ],
});

export const dataLoadedWithoutGrafana = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, grafanaUrl: null, monthlyActiveUsers: 0 } }],
});

export const dataLoadedWithNetworkGroupEnabled = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [
    {
      ...loadedItem,
      credentialsState: {
        type: 'loaded',
        ...credentials,
        networkGroup: { status: 'enabled', id: 'ng_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX' },
      },
    },
  ],
});

export const skeleton = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [loadingItem],
});

export const waitingWithRestarting = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, headerState: { type: 'restarting', ...header } }],
});

export const waitingWithRebuilding = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, headerState: { type: 'rebuilding', ...header } }],
});

export const updatingName = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, adminState: { type: 'updating-name', ...admin } }],
});

export const updatingTags = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, adminState: { type: 'updating-tags', ...admin } }],
});

export const deleting = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, adminState: { type: 'deleting', ...admin } }],
});

export const error = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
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
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, headerState: { type: 'error' } }],
});

export const errorWithInfo = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, infoState: { type: 'error' } }],
});

export const errorWithCredentials = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, credentialsState: { type: 'error' } }],
});

export const errorWithAdmin = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [{ ...loadedItem, adminState: { type: 'error' } }],
});

export const simulationsWithLoaded = makeStory(conf, {
  /** @type {Partial<CcKeycloakDashboard>[]} */
  items: [loadingItem],
  simulations: [
    storyWait(
      2000,
      /** @param {CcKeycloakDashboard[]} components */
      ([component]) => {
        Object.assign(component, loadedItem);
      },
    ),
  ],
});
