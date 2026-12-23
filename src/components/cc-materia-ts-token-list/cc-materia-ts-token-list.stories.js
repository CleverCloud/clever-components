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
 * @import { MateriaTsManagedToken } from './cc-materia-ts-token-list.types.js'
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

/** @param {CcMateriaTsTokenList} component */
function openDialog(component) {
  component.shadowRoot.querySelector('cc-button').shadowRoot.querySelector('button').click();
}

export const defaultStory = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...managedToken } }],
});

export const skeleton = makeStory(conf, {
  items: [{ state: { type: 'loading' } }],
});

export const error = makeStory(conf, {
  items: [{ state: { type: 'error' } }],
});

export const dataLoadedWithLongRenewalPeriod = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...managedToken, renewalPeriod: 15 } }],
});

export const dataLoadedWithNeverRenewed = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...managedToken, lastRenewalDate: null } }],
});

export const dataLoadedWithNoExpiration = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...managedToken, lastRenewalDate: null, nextRenewalDate: null } }],
});

export const editingRenewalPeriod = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...managedToken } }],
  onUpdateComplete: openDialog,
});

export const updatingRenewalPeriod = makeStory(conf, {
  items: [{ state: { type: 'loaded', ...managedToken } }],
  /** @param {CcMateriaTsTokenList} component */
  onUpdateComplete: (component) => {
    // the dialog can only be opened before the update starts
    openDialog(component);
    component.state = { type: 'updating-renewal-period', ...managedToken };
  },
});

export const simulationsWithLoadingSuccess = makeStory(conf, {
  items: [{ state: { type: 'loading' } }],
  simulations: [
    storyWait(2000, ([component]) => {
      component.state = { type: 'loaded', ...managedToken };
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
