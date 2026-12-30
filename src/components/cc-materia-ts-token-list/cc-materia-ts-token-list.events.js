import { CcEvent } from '../../lib/events.js';

/**
 * @import { MateriaTsTokenTagsUpdate } from './cc-materia-ts-token-list.types.js'
 */

/**
 * Dispatched when a change of the renewal period of the managed tokens is requested, with the new period in days.
 * @extends {CcEvent<number>}
 */
export class CcMateriaTsTokenRenewalPeriodChangeEvent extends CcEvent {
  static TYPE = 'cc-materia-ts-token-renewal-period-change';

  /** @param {number} renewalPeriod */
  constructor(renewalPeriod) {
    super(CcMateriaTsTokenRenewalPeriodChangeEvent.TYPE, renewalPeriod);
  }
}

/**
 * Dispatched when the revocation of an additional token is requested, with the ID of the token.
 * @extends {CcEvent<string>}
 */
export class CcMateriaTsTokenRevokeEvent extends CcEvent {
  static TYPE = 'cc-materia-ts-token-revoke';

  /** @param {string} tokenId */
  constructor(tokenId) {
    super(CcMateriaTsTokenRevokeEvent.TYPE, tokenId);
  }
}

/**
 * Dispatched when the replacement of the tags of an additional token is requested.
 * @extends {CcEvent<MateriaTsTokenTagsUpdate>}
 */
export class CcMateriaTsTokenTagsUpdateEvent extends CcEvent {
  static TYPE = 'cc-materia-ts-token-tags-update';

  /** @param {MateriaTsTokenTagsUpdate} detail */
  constructor(detail) {
    super(CcMateriaTsTokenTagsUpdateEvent.TYPE, detail);
  }
}
