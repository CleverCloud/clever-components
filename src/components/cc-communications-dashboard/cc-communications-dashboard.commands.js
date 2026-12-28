// `@clevercloud/client` has no command for the communication route yet: this is a minimal local one.
// Remove it, and import the client one instead, once the client ships it.
import { get, QueryParams, safeUrl, SimpleCommand } from '@clevercloud/client/cc-client.js';

/**
 * @import {
 *   CommunicationCampaignsResponse,
 *   CommunicationResponse,
 *   CommunicationUsageResponse,
 *   GetCommunicationCampaignsCommandInput,
 *   GetCommunicationCommandInput,
 *   GetCommunicationUsageCommandInput,
 * } from './cc-communications-dashboard.types.js'
 */

/**
 * Retrieves a communication add-on: its status, its linked product, its channels and the URL of its API.
 *
 * `communicationId` is the `realId` of the add-on. The token itself is not part of the response, it is exposed
 * in the environment variables of the add-on.
 *
 * @endpoint [GET] /tenants/:XXX/communications/:XXX
 * @extends {SimpleCommand<'cc-api', GetCommunicationCommandInput, CommunicationResponse>}
 */
export class GetCommunicationCommand extends SimpleCommand {
  /** @returns {'cc-api'} */
  get api() {
    return 'cc-api';
  }

  /** @param {GetCommunicationCommandInput} params */
  toRequestParams(params) {
    return get(safeUrl`/tenants/${params.ownerId}/communications/${params.communicationId}`);
  }

  getIdsToResolve() {
    return { ownerId: true };
  }

  isIdempotent() {
    return true;
  }
}

/**
 * Retrieves the usage of a communication add-on over a period: quotas, totals per channel and buckets.
 *
 * The quotas are rolling windows (last hour, last 24 hours), whatever the period is.
 *
 * @endpoint [GET] /tenants/:XXX/communications/:XXX/usage
 * @extends {SimpleCommand<'cc-api', GetCommunicationUsageCommandInput, CommunicationUsageResponse>}
 */
export class GetCommunicationUsageCommand extends SimpleCommand {
  /** @returns {'cc-api'} */
  get api() {
    return 'cc-api';
  }

  /** @param {GetCommunicationUsageCommandInput} params */
  toRequestParams(params) {
    const queryParams = new QueryParams().set('period', params.period);
    return get(safeUrl`/tenants/${params.ownerId}/communications/${params.communicationId}/usage`, queryParams);
  }

  getIdsToResolve() {
    return { ownerId: true };
  }

  isIdempotent() {
    return true;
  }
}

/**
 * Retrieves one page of the campaigns of a communication add-on, newest first, rehearsals excluded.
 *
 * @endpoint [GET] /tenants/:XXX/communications/:XXX/usage/campaigns
 * @extends {SimpleCommand<'cc-api', GetCommunicationCampaignsCommandInput, CommunicationCampaignsResponse>}
 */
export class GetCommunicationCampaignsCommand extends SimpleCommand {
  /** @returns {'cc-api'} */
  get api() {
    return 'cc-api';
  }

  /** @param {GetCommunicationCampaignsCommandInput} params */
  toRequestParams(params) {
    const queryParams = new QueryParams();
    if (params.limit != null) {
      queryParams.set('limit', params.limit);
    }
    if (params.cursor != null) {
      queryParams.set('cursor', params.cursor);
    }
    return get(
      safeUrl`/tenants/${params.ownerId}/communications/${params.communicationId}/usage/campaigns`,
      queryParams,
    );
  }

  getIdsToResolve() {
    return { ownerId: true };
  }

  isIdempotent() {
    return true;
  }
}
