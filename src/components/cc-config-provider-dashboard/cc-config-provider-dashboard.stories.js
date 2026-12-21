import { getAssetUrl } from '../../lib/assets-url.js';
import { ZONE } from '../../stories/fixtures/zones.js';
import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-notice/cc-notice.js';
import './cc-config-provider-dashboard.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-config-provider-dashboard>',
  component: 'cc-config-provider-dashboard',
};

const conf = { component: 'cc-config-provider-dashboard' };

/**
 * @import { CcConfigProviderDashboard } from './cc-config-provider-dashboard.js'
 * @import { ConfigProviderHeader } from './cc-config-provider-dashboard.types.js'
 * @import { EnvVarFormStateLoaded } from '../cc-env-var-form/cc-env-var-form.types.js'
 */

/** @type {ConfigProviderHeader} */
const header = {
  id: 'config_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: 'my-config',
  providerName: 'Configuration provider',
  logoUrl: getAssetUrl('/logos/configprovider.svg'),
  zone: ZONE,
};

/** @type {EnvVarFormStateLoaded} */
const envVarFormState = {
  type: 'loaded',
  validationMode: 'simple',
  variables: [
    { name: 'API_URL', value: 'https://api.example.com' },
    { name: 'FEATURE_FLAG', value: 'enabled' },
    { name: 'LOG_LEVEL', value: 'info' },
  ],
};

const admin = {
  id: 'addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  name: header.name,
  tags: ['config', 'production'],
};

/** @type {Partial<CcConfigProviderDashboard>} */
const loadedItem = {
  headerState: { type: 'loaded', ...header },
  addonName: header.name,
  resourceId: admin.id,
  envVarFormState,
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

export const dataLoadedWithoutVariables = makeStory(conf, {
  items: [{ ...loadedItem, envVarFormState: { ...envVarFormState, variables: [] } }],
});

export const skeleton = makeStory(conf, { items: [{}] });

export const savingVariables = makeStory(conf, {
  items: [{ ...loadedItem, envVarFormState: { ...envVarFormState, type: 'saving' } }],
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
      envVarFormState: { type: 'error' },
      adminState: { type: 'error' },
    },
  ],
});

export const errorWithHeader = makeStory(conf, {
  items: [{ ...loadedItem, headerState: { type: 'error' } }],
});

export const errorWithEnvVarForm = makeStory(conf, {
  items: [{ ...loadedItem, envVarFormState: { type: 'error' } }],
});

export const errorWithAdmin = makeStory(conf, {
  items: [{ ...loadedItem, adminState: { type: 'error' } }],
});
