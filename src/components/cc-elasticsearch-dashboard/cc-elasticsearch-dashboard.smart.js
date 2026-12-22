import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetElasticsearchInfoCommand } from '@clevercloud/client/cc-api-commands/elasticsearch/get-elasticsearch-info-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { setupAddonAdmin } from '../../lib/addon-dashboard/admin.js';
import { getPlanFeatures } from '../../lib/addon-dashboard/plan-features.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { getGrafanaAppLink } from '../cc-addon-info/cc-addon-info.client.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-elasticsearch-dashboard.js';

/**
 * @import { CcElasticsearchDashboard } from './cc-elasticsearch-dashboard.js'
 * @import { ElasticsearchInfo } from '@clevercloud/client/cc-api-commands/elasticsearch/elasticsearch.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

const PLAN_FEATURE_CODES = ['cpu', 'memory', 'disk-size'];

defineSmartComponent({
  selector: 'cc-elasticsearch-dashboard',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
    appOverviewUrlPattern: { type: String },
    logsUrlPattern: { type: String },
    grafanaLink: { type: Object, optional: true },
    productStatus: { type: String, optional: true },
  },
  /** @param {OnContextUpdateArgs<CcElasticsearchDashboard>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId, appOverviewUrlPattern, logsUrlPattern, grafanaLink, productStatus } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);
    /** @type {string | null} Set if admin renames the add-on before the header loads. */
    let newName = null;

    updateComponent('headerState', { type: 'loading' });
    updateComponent('infoState', { type: 'loading' });
    updateComponent('credentialsState', { type: 'loading' });

    const addonPromise = ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal });
    const zonePromise = addonPromise.then((addon) =>
      ccApiClient.send(new GetZoneCommand({ zoneName: addon.zone, ownerId }), { signal }),
    );
    const elasticsearchPromise = ccApiClient.send(new GetElasticsearchInfoCommand({ addonId }), { signal });

    /**
     * @param {'headerState' | 'infoState' | 'credentialsState'} stateName
     * @returns {(error: unknown) => void}
     */
    function onLoadingError(stateName) {
      return (error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent(stateName, { type: 'error' });
        });
    }

    Promise.all([addonPromise, elasticsearchPromise, zonePromise])
      .then(([addon, elasticsearch, zone]) => {
        const { host } = elasticsearch.config;
        const hasApmUrl = host != null && isServiceEnabled(elasticsearch, 'apm');
        const hasKibanaUrl = host != null && isServiceEnabled(elasticsearch, 'kibana');

        updateComponent('headerState', {
          type: 'loaded',
          id: addon.realId,
          name: newName ?? addon.name,
          providerName: addon.provider.name,
          logoUrl: addon.provider.logoUrl,
          zone,
          logsUrl: logsUrlPattern.replace(':id', addon.id),
          apmUrl: hasApmUrl ? `https://kibana-${host}/app/apm` : null,
          kibanaUrl: hasKibanaUrl ? `https://kibana-${host}/` : null,
          productStatus,
        });
      })
      .catch(onLoadingError('headerState'));

    /**
     * The application IDs are only set once the service is provisioned, so an enabled service may not have one yet.
     *
     * @param {boolean} isEnabled
     * @param {string | undefined} appId
     */
    function getServiceAppUrl(isEnabled, appId) {
      return isEnabled && appId != null ? appOverviewUrlPattern.replace(':id', appId) : null;
    }

    Promise.all([addonPromise, elasticsearchPromise])
      .then(async ([addon, elasticsearch]) => {
        const grafanaUrl = await getGrafanaAppLink({
          grafanaLink,
          ownerId,
          dashboardPath: '/d/elasticsearch/elasticsearch-cluster',
          appId: addon.realId,
          ccApiClient,
          signal,
        });

        updateComponent('infoState', {
          type: 'loaded',
          version: elasticsearch.version,
          creationDate: addon.createdAt,
          planName: addon.plan.name,
          planFeatures: getPlanFeatures(addon.plan, PLAN_FEATURE_CODES),
          encryption: elasticsearch.features.find((feature) => feature.name === 'encryption')?.isEnabled,
          grafanaUrl,
          apmAppUrl: getServiceAppUrl(isServiceEnabled(elasticsearch, 'apm'), elasticsearch.apmApplication),
          kibanaAppUrl: getServiceAppUrl(isServiceEnabled(elasticsearch, 'kibana'), elasticsearch.kibanaApplication),
        });
      })
      .catch(onLoadingError('infoState'));

    elasticsearchPromise
      .then((elasticsearch) => {
        const { config } = elasticsearch;

        updateComponent('credentialsState', {
          type: 'loaded',
          host: config.host,
          user: config.user,
          password: config.password,
          apm: isServiceEnabled(elasticsearch, 'apm')
            ? { user: config.apmUser, password: config.apmPassword, token: config.apmAuthToken }
            : null,
          kibana: isServiceEnabled(elasticsearch, 'kibana')
            ? { user: config.kibanaUser, password: config.kibanaPassword }
            : null,
        });
      })
      .catch(onLoadingError('credentialsState'));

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

/**
 * @param {ElasticsearchInfo} elasticsearch
 * @param {'apm' | 'kibana'} serviceName
 * @returns {boolean}
 */
function isServiceEnabled(elasticsearch, serviceName) {
  return elasticsearch.services.some((service) => service.name === serviceName && service.isEnabled);
}
