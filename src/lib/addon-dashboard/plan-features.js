import { i18n } from '../../translations/translation.js';

/**
 * @import { AddonProviderPlan } from '@clevercloud/client/cc-api-commands/addon-provider/addon-provider.types.js'
 * @import { FormattedFeature } from '../../components/common.types.js'
 */

/**
 * Picks plan features and formats them for display, in the order of the given codes.
 * Features missing from the plan are skipped.
 *
 * @param {Pick<AddonProviderPlan, 'features'>} plan
 * @param {string[]} featureCodes - The codes to pick, as exposed by the API
 * @param {Record<string, string>} [displayCodes] - The codes to display when they differ from the ones exposed by the API
 * @returns {FormattedFeature[]}
 */
export function getPlanFeatures(plan, featureCodes, displayCodes = {}) {
  return featureCodes
    .map((code) => plan.features.find((feature) => feature.nameCode === code))
    .filter((feature) => feature != null)
    .map((feature) => ({
      code: displayCodes[feature.nameCode] ?? feature.nameCode,
      type: /** @type {FormattedFeature['type']} */ (feature.type.toLowerCase()),
      value: feature.computableValue ?? '',
      name: feature.name,
    }));
}

/** @type {Record<string, () => string>} */
const FEATURE_LABELS = {
  'connection-limit': () => i18n('cc-addon-dashboard.specification.connection-limit'),
  cpu: () => i18n('cc-addon-dashboard.specification.cpu'),
  'data-exploration': () => i18n('cc-addon-dashboard.specification.data-exploration'),
  databases: () => i18n('cc-addon-dashboard.specification.databases'),
  'db-analysis': () => i18n('cc-addon-dashboard.specification.db-analysis'),
  dedicated: () => i18n('cc-addon-dashboard.specification.dedicated'),
  'disk-size': () => i18n('cc-addon-dashboard.specification.disk-size'),
  'encryption-at-rest': () => i18n('cc-addon-dashboard.encryption.heading'),
  gpu: () => i18n('cc-addon-dashboard.specification.gpu'),
  'has-logs': () => i18n('cc-addon-dashboard.specification.has-logs'),
  'has-metrics': () => i18n('cc-addon-dashboard.specification.has-metrics'),
  'is-migratable': () => i18n('cc-addon-dashboard.specification.is-migratable'),
  'max-db-size': () => i18n('cc-addon-dashboard.specification.max-db-size'),
  memory: () => i18n('cc-addon-dashboard.specification.memory'),
  mounts: () => i18n('cc-fs-bucket-dashboard.mounts'),
  plan: () => i18n('cc-addon-dashboard.plan.heading'),
  users: () => i18n('cc-addon-dashboard.specification.users'),
  version: () => i18n('cc-addon-dashboard.version.heading'),
};

/** @param {FormattedFeature} feature */
function formatFeatureLabel({ code, name }) {
  return FEATURE_LABELS[code]?.() ?? name ?? code;
}

/** @param {FormattedFeature} feature */
function formatFeatureValue({ code, type, value }) {
  switch (type) {
    case 'boolean':
      return i18n('cc-addon-dashboard.type.boolean', { boolean: value === 'true' });
    case 'boolean-shared':
      return i18n('cc-addon-dashboard.type.boolean-shared', { shared: value === 'shared' });
    case 'bytes':
      return code === 'memory' && value === '0'
        ? i18n('cc-addon-dashboard.type.boolean-shared', { shared: true })
        : i18n('cc-addon-dashboard.type.bytes', { bytes: Number(value) });
    case 'number':
      return code === 'cpu' && value === '0'
        ? i18n('cc-addon-dashboard.type.boolean-shared', { shared: true })
        : i18n('cc-addon-dashboard.type.number', { number: Number(value) });
    case 'number-cpu-runtime':
      return typeof value === 'object' && value != null
        ? i18n('cc-addon-dashboard.type.number-cpu-runtime', value)
        : '';
    case 'string':
      return value?.toString() ?? '';
    default:
      return '';
  }
}

/**
 * @param {string} planName
 * @param {FormattedFeature[]} [features]
 * @returns {Array<{ label: string, value: string }>}
 */
export function formatPlanFeatures(planName, features = []) {
  return [
    { label: i18n('cc-addon-dashboard.plan.heading'), value: planName },
    ...features.map((feature) => ({ label: formatFeatureLabel(feature), value: formatFeatureValue(feature) })),
  ];
}
