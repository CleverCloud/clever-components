import { CcEvent } from '../../lib/events.js';

/**
 * @import { NewMateriaTsToken } from './cc-materia-ts-token-creation-form.types.js'
 */

/**
 * Dispatched when the creation of an additional Materia TS token is requested.
 * @extends {CcEvent<NewMateriaTsToken>}
 */
export class CcMateriaTsTokenCreateEvent extends CcEvent {
  static TYPE = 'cc-materia-ts-token-create';

  /** @param {NewMateriaTsToken} detail */
  constructor(detail) {
    super(CcMateriaTsTokenCreateEvent.TYPE, detail);
  }
}
