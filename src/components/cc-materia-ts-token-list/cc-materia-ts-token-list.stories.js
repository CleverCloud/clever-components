import { makeStory, storyWait } from '../../stories/lib/make-story.js';
import './cc-materia-ts-token-list.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-materia-ts-token-list>',
  component: 'cc-materia-ts-token-list',
};

const conf = {
  component: 'cc-materia-ts-token-list',
};

/**
 * @import { CcMateriaTsTokenList } from './cc-materia-ts-token-list.js'
 * @import { MateriaTsAdditionalTokenState, MateriaTsManagedToken } from './cc-materia-ts-token-list.types.js'
 */

/** @type {MateriaTsManagedToken} */
const managedToken = {
  readToken: 'fake-read-token',
  writeToken: 'fake-write-token',
  lastRenewalDate: '2025-04-16T14:25:00Z',
  nextRenewalDate: '2025-05-15T14:25:00Z',
  renewalPeriod: 1,
  minRenewalPeriod: 1,
  maxRenewalPeriod: 15,
};

/** @type {Array<MateriaTsAdditionalTokenState>} */
const additionalTokens = [
  {
    type: 'idle',
    id: 'token_bd367d99-5e42-4934-9b50-40a4a6d01766',
    kind: 'READ',
    name: 'Grafana',
    description: 'Read the production series from the dashboards.',
    tags: ['grafana', 'prod'],
    labels: { site: 'lyon', env: 'prod' },
    status: 'ACTIVE',
    creationDate: '2025-01-16T13:33:00Z',
    expirationDate: '2026-01-16T13:33:00Z',
    token: 'fake-materia-ts-token-1',
  },
  {
    type: 'idle',
    id: 'token_0f5f5c0e-2f3b-4e8c-9a51-6f1d8b2c7a90',
    kind: 'WRITE',
    name: 'CI benchmarks',
    tags: [],
    labels: {},
    status: 'ACTIVE',
    creationDate: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
    expirationDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
    token: 'fake-materia-ts-token-2',
  },
  {
    type: 'idle',
    id: 'token_7c2b1d4e-8a9f-4b3c-a1d2-e3f4a5b6c7d8',
    kind: 'WRITE',
    name: 'Old ingestion script',
    description: 'Replaced by the Telegraf agent.',
    tags: ['legacy'],
    labels: { site: 'lyon' },
    status: 'EXPIRED',
    creationDate: '2024-01-16T13:33:00Z',
    expirationDate: '2024-04-17T13:33:00Z',
    token: 'fake-materia-ts-token-3',
  },
  {
    type: 'idle',
    id: 'token_1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
    kind: 'READ',
    name: 'Leaked token',
    tags: [],
    labels: {},
    status: 'REVOKED',
    creationDate: '2025-02-01T09:00:00Z',
    expirationDate: '2025-08-01T09:00:00Z',
    token: 'fake-materia-ts-token-4',
  },
];

const loaded = { ...managedToken, additionalTokens };

/** @param {CcMateriaTsTokenList} component */
function openDialog(component) {
  component.shadowRoot.querySelector('cc-button').shadowRoot.querySelector('button').click();
}

export const defaultStory = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded } }],
});

export const skeleton = makeStory(conf, {
  items: [{ state: { type: 'loading' } }],
});

export const error = makeStory(conf, {
  items: [{ state: { type: 'error' } }],
});

export const dataLoadedWithNoAdditionalTokens = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded, additionalTokens: [] } }],
});

export const revokingToken = makeStory(conf, {
  items: [
    {
      state: {
        type: 'loaded',
        ...loaded,
        additionalTokens: additionalTokens.map((token, index) =>
          index === 0 ? { ...token, type: 'revoking' } : token,
        ),
      },
    },
  ],
});

export const editingTags = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded } }],
  /** @param {CcMateriaTsTokenList} component */
  onUpdateComplete: (component) => {
    component._onTagsDialogOpen(additionalTokens[0].id);
  },
});

export const updatingTags = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded } }],
  /** @param {CcMateriaTsTokenList} component */
  onUpdateComplete: (component) => {
    // the dialog can only be opened before the update starts
    component._onTagsDialogOpen(additionalTokens[0].id);
    component.state = {
      type: 'loaded',
      ...loaded,
      additionalTokens: additionalTokens.map((token, index) =>
        index === 0 ? { ...token, type: 'updating-tags' } : token,
      ),
    };
  },
});

export const dataLoadedWithLongRenewalPeriod = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded, renewalPeriod: 15 } }],
});

export const dataLoadedWithNeverRenewed = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded, lastRenewalDate: null } }],
});

export const dataLoadedWithNoExpiration = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded, lastRenewalDate: null, nextRenewalDate: null } }],
});

export const editingRenewalPeriod = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded } }],
  onUpdateComplete: openDialog,
});

export const updatingRenewalPeriod = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...loaded } }],
  /** @param {CcMateriaTsTokenList} component */
  onUpdateComplete: (component) => {
    // the dialog can only be opened before the update starts
    openDialog(component);
    component.state = { type: 'updating-renewal-period', ...loaded };
  },
});

export const simulationsWithLoadingSuccess = makeStory(conf, {
  items: [{ state: { type: 'loading' } }],
  simulations: [
    storyWait(2000, ([component]) => {
      component.state = { type: 'loaded', ...loaded };
    }),
  ],
});

export const simulationsWithLoadingError = makeStory(conf, {
  items: [{ state: { type: 'loading' } }],
  simulations: [
    storyWait(2000, ([component]) => {
      component.state = { type: 'error' };
    }),
  ],
});
