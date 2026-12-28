// `@clevercloud/client` has no command for the communication route yet: this is a minimal local one.
// Remove it, and import the client one instead, once the client ships it.
import { get, safeUrl, SimpleCommand } from '@clevercloud/client/cc-client.js';

/**
 * @import { CommunicationResponse, GetCommunicationCommandInput } from './cc-communications-dashboard.types.js'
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
