import { makeStory } from '../../stories/lib/make-story.js';
import './cc-addon-version.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-addon-version>',
  component: 'cc-addon-version',
};

const conf = { component: 'cc-addon-version' };

/**
 * @import { CcAddonVersion } from './cc-addon-version.js'
 * @import { AddonVersionStateUpdateAvailable, AddonVersionStateUpToDate } from './cc-addon-version.types.js'
 */

/** @type {AddonVersionStateUpToDate} */
const current = { type: 'up-to-date', installed: '26.3.0', latest: '26.3.0' };

/** @type {AddonVersionStateUpdateAvailable} */
const update = {
  type: 'update-available',
  installed: '26.2.5',
  latest: '26.3.0',
  available: ['26.3.0', '26.2.6'],
  changelogLink: 'https://example.com/changelog',
};

export const defaultStory = makeStory(conf, { items: [{ state: current }] });

export const skeleton = makeStory(conf, { items: [{ state: current, skeleton: true }] });

export const dataLoadedWithUpdateAvailable = makeStory(conf, { items: [{ state: update }] });

export const dataLoadedWithOpenDialog = makeStory(conf, {
  items: [{ state: update }],
  /** @param {CcAddonVersion} component */
  onUpdateComplete(component) {
    component.shadowRoot.querySelector('cc-button').shadowRoot.querySelector('button').click();
  },
});

export const waiting = makeStory(conf, {
  items: [{ state: { ...update, type: 'requesting-update' } }],
});
