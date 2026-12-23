import { GetGrafanaCommand } from '@clevercloud/client/cc-api-commands/grafana/get-grafana-command.js';
import { tolerateNotFound } from '@clevercloud/client/utils/error-utils.js';

/**
 * @import { CcApiClient } from '@clevercloud/client/cc-api-client.js'
 */

/**
 * Resolves the Grafana app link for an addon.
 *
 * - If `grafanaLink` is `null` (Grafana disabled in the console), returns `null`.
 * - If the Grafana org exists, builds a dashboard URL with the given `dashboardPath` and `appId`.
 * - If the Grafana org does not exist, falls back to `grafanaLink.console`.
 *
 * @param {object} params
 * @param {{ base: string, console: string } | null} params.grafanaLink
 * @param {string} params.ownerId
 * @param {string} params.dashboardPath - Grafana dashboard path (e.g. '/d/runtime/application-runtime')
 * @param {string} params.appId - Value for the `var-SELECT_APP` query parameter
 * @param {CcApiClient} params.ccApiClient
 * @param {AbortSignal} params.signal
 * @returns {Promise<string | null>}
 */
export async function getGrafanaAppLink({ grafanaLink, ownerId, dashboardPath, appId, ccApiClient, signal }) {
  if (grafanaLink == null) {
    return null;
  }

  const grafanaOrg = await tolerateNotFound(ccApiClient.send(new GetGrafanaCommand({ ownerId }), { signal }));

  if (grafanaOrg != null) {
    const url = new URL(dashboardPath, grafanaLink.base);
    url.searchParams.set('orgId', String(grafanaOrg.id));
    url.searchParams.set('var-SELECT_APP', appId);
    return url.toString();
  }

  return grafanaLink.console;
}
