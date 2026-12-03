import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { GetPostgresqlInfoCommand } from '@clevercloud/client/cc-api-commands/postgresql/get-postgresql-info-command.js';
import { unlessAborted } from '../../lib/abortable.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-addon-info.js';

/**
 * @import { CcAddonInfo } from './cc-addon-info.js'
 * @import { AddonInfoStateLoading } from './cc-addon-info.types.js'
 * @import { FormattedFeature } from '../common.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 */

defineSmartComponent({
  selector: 'cc-addon-info[smart-mode="postgresql"]',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
  },
  /**
   * @param {OnContextUpdateArgs<CcAddonInfo>} _
   */
  onContextUpdate({ context, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId } = context;

    const ccApiClient = getCcApiClientWithOAuth(apiConfig);

    /**
     * @type {AddonInfoStateLoading}
     */
    const LOADING_STATE = {
      type: 'loading',
      version: {
        stateType: 'up-to-date',
        installed: '0.0.0',
        latest: '0.0.0',
      },
      creationDate: '2025-08-06 15:03:00',
      specifications: [
        {
          code: 'plan',
          type: 'string',
          value: 'XS',
        },
        {
          code: 'cpu',
          type: 'number',
          value: 1,
        },
        {
          code: 'memory',
          type: 'bytes',
          value: 5,
        },
        {
          code: 'connection-limit',
          type: 'number',
          value: 45,
        },
        {
          code: 'max-db-size',
          type: 'bytes',
          value: 1,
        },
      ],
      encryption: true,
      replicationRole: 'Primary',
    };

    updateComponent('state', { type: 'loading', ...LOADING_STATE });
    updateComponent('docLink', {
      text: i18n('cc-addon-info.doc-link.postgresql'),
      href: getDocUrl('/addons/postgresql'),
    });

    Promise.all([
      ccApiClient.send(new GetAddonCommand({ ownerId, addonId }), { signal }),
      ccApiClient.send(new GetPostgresqlInfoCommand({ addonId }), { signal }),
    ])
      .then(([addon, postgresqlInfo]) => {
        const selectedFeatureCodes = ['cpu', 'memory', 'connection-limit', 'disk-size'];
        const features = selectedFeatureCodes
          .map((code) => addon.plan.features.find((f) => f.nameCode === code))
          .filter((feature) => feature != null)
          .map(
            (feature) =>
              /** @type {FormattedFeature} */ ({
                // The API exposes the "Max db size" feature with the `disk-size` code
                code: feature.nameCode === 'disk-size' ? 'max-db-size' : feature.nameCode,
                type: /** @type {FormattedFeature['type']} */ (feature.type.toLowerCase()),
                value: feature.computableValue ?? '',
                name: feature.name,
              }),
          );

        /** @type {Array<FormattedFeature>} */
        const specifications = [
          {
            code: 'plan',
            type: 'string',
            value: addon.plan.name,
          },
          ...features,
        ];

        const encryptionFeature = postgresqlInfo.features.find((f) => f.name === 'encryption');

        updateComponent('state', {
          type: 'loaded',
          version: {
            stateType: 'up-to-date',
            installed: postgresqlInfo.version,
            latest: postgresqlInfo.version,
          },
          creationDate: addon.createdAt,
          specifications,
          encryption: encryptionFeature?.isEnabled,
        });
      })
      .catch((error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent('state', { type: 'error' });
        }),
      );
  },
});
