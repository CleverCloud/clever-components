import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-materia-ts-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-materia-ts-dashboard>',
  component: 'cc-materia-ts-dashboard',
};

const conf = { component: 'cc-materia-ts-dashboard' };

/**
 * @import { CcMateriaTsDashboard } from './cc-materia-ts-dashboard.js'
 * @import { MateriaTsEndpoint, MateriaTsHeader, MateriaTsInfo } from './cc-materia-ts-dashboard.types.js'
 */

/** @type {MateriaTsHeader} */
const header = {
  id: 'ts_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-materia-ts',
  providerName: 'Materia TS',
  logoUrl: getAssetUrl('/logos/materia-ts.png'),
  zone: ZONE,
  productStatus: 'Beta',
};

/** @type {MateriaTsInfo} */
const info = {
  version: '3.4.1',
  creationDate: '2025-04-16T12:25:00Z',
  grafanaUrl: 'https://example.com/grafana',
  activeSeries: { used: 6565, limit: 10_000, bounds: { min: 100, max: 1_000_000 } },
  pointsPerDay: { used: 18_400_000, limit: 50_000_000, bounds: { min: 1, max: 50_000_000 } },
};

const DOC_URL = 'https://www.clever.cloud/developers/doc/addons/materia-ts/';

/** @type {MateriaTsEndpoint[]} */
const endpoints = [
  {
    name: 'sensision',
    url: 'https://materiats.eu-fr-1.services.example.com/api/v0/update',
    documentationUrl: `${DOC_URL}#using-your-materia-ts-add-on`,
  },
  {
    name: 'warpscript',
    url: 'https://materiats.eu-fr-1.services.example.com/api/v0/exec',
    documentationUrl: `${DOC_URL}#using-your-materia-ts-add-on`,
  },
  {
    name: 'prometheus remote write',
    url: 'https://catalyst-materiats.eu-fr-1.services.example.com/prometheus/remote_write',
    documentationUrl: `${DOC_URL}#send-metrics-with-prometheus`,
  },
  {
    name: 'promql',
    url: 'https://prometheus-materiats.eu-fr-1.services.example.com/prometheus',
    documentationUrl: `${DOC_URL}#query-with-promql`,
  },
];

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['foo:bar', 'simple:tag'],
};

/** @type {Partial<CcMateriaTsDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  infoState: { type: 'loaded', ...info },
  endpointsState: { type: 'loaded', endpoints },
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

export const dataLoadedWithQuotasAlmostReached = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        activeSeries: { ...info.activeSeries, used: 9000 },
        pointsPerDay: { ...info.pointsPerDay, used: 45_000_000 },
      },
    },
  ],
});

export const dataLoadedWithQuotasReached = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        activeSeries: { ...info.activeSeries, used: 10_000 },
        pointsPerDay: { ...info.pointsPerDay, used: 51_200_000 },
      },
    },
  ],
});

export const dataLoadedWithoutUsage = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        activeSeries: { ...info.activeSeries, used: null },
        pointsPerDay: { ...info.pointsPerDay, used: null },
      },
    },
  ],
});

export const dataLoadedWithoutQuotaBounds = makeStory(conf, {
  items: [
    {
      ...loadedItem,
      infoState: {
        type: 'loaded',
        ...info,
        activeSeries: { ...info.activeSeries, bounds: null },
        pointsPerDay: { ...info.pointsPerDay, bounds: null },
      },
    },
  ],
});

export const dataLoadedWithoutVersionAndGrafana = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'loaded', ...info, version: null, grafanaUrl: null } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const editingQuotaWithActiveSeries = makeStory(conf, {
  items: [loadedItem],
  onUpdateComplete: (/** @type {CcMateriaTsDashboard} */ component) => {
    component._editedQuota = 'activeSeries';
  },
});

export const editingQuotaWithPointsPerDay = makeStory(conf, {
  items: [loadedItem],
  onUpdateComplete: (/** @type {CcMateriaTsDashboard} */ component) => {
    component._editedQuota = 'pointsPerDay';
  },
});

export const updatingQuota = makeStory(conf, {
  items: [{ ...loadedItem, infoState: { type: 'updating-quota', updatingQuota: 'activeSeries', ...info } }],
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
      endpointsState: { type: 'error' },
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

export const errorWithEndpoints = makeStory(conf, {
  items: [{ ...loadedItem, endpointsState: { type: 'error' } }],
});

export const errorWithAdmin = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'error' } }],
});
