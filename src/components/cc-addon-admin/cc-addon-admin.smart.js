import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-addon-admin.js';

/**
 * @import { CcAddonAdmin } from './cc-addon-admin.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-addon-admin',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
  },
  /**
   * @param {OnContextUpdateArgs<CcAddonAdmin>} args
   */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });

    setupAddonAdmin({
      component,
      onEvent,
      updateAdminState: (state) => updateComponent('state', state),
      ccApiClient,
      ownerId,
      addonId,
      addonPromise,
      signal,
    });
  },
});
