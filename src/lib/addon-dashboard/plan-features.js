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
