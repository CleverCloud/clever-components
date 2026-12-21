import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetJenkinsInfoCommand } from '@clevercloud/client/cc-api-commands/jenkins/get-jenkins-info-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-jenkins-dashboard.js';

/**
 * @import { CcJenkinsDashboard } from './cc-jenkins-dashboard.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

const PLAN_FEATURE_CODES = ['cpu', 'memory', 'disk-size'];

defineSmartComponent({
  selector: 'cc-jenkins-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    logsUrlPattern: { type: String },
  },
  /** @param {OnContextUpdateArgs<CcJenkinsDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, logsUrlPattern } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const jenkinsPromise = ccApiClient.send(new GetJenkinsInfoCommand({ addonId }), { signal });

    /**
     * @param {'headerState' | 'infoState'} stateName
     * @returns {(error: unknown) => void}
     */
    function onLoadingError(stateName) {
      return (error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent(stateName, { type: 'error' });
        });
    }

    Promise.all([addonPromise, jenkinsPromise, zonePromise])
      .then(([addon, jenkins, zone]) => {
        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
          accessUrl: `https://${jenkins.host}`,
          logsUrl: logsUrlPattern.replace(':id', addon.id),
        });
      })
      .catch(onLoadingError('headerState'));

    Promise.all([addonPromise, jenkinsPromise])
      .then(([addon, jenkins]) => {
        updateComponent('infoState', {
          type: 'loaded',
          version: jenkins.version,
          creationDate: addon.createdAt,
          planName: addon.plan.name,
          planFeatures: getPlanFeatures(addon.plan, PLAN_FEATURE_CODES),
          encryption: jenkins.features.find((feature) => feature.name === 'encryption')?.isEnabled,
        });
      })
      .catch(onLoadingError('infoState'));

    setupAddonAdmin({
      component,
      onEvent,
      updateAdminState: (state) => updateComponent('adminState', state),
      ccApiClient,
      ownerId,
      addonId,
      addonPromise,
      signal,
      onNameChanged(name) {
        newName = name;
        updateComponent('headerState', (state) => {
          if (state.type === 'loaded') {
            state.name = name;
          }
        });
      },
    });
  },
});
