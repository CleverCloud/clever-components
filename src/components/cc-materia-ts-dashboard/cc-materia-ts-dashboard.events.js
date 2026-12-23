import { CcEvent } from '../../lib/events.js';

/**
 * @import { MateriaTsQuotaChange } from './cc-materia-ts-dashboard.types.js'
 */

/**
 * Dispatched when a new limit was requested for one of the quotas of a Materia TS add-on.
 * @extends {CcEvent<MateriaTsQuotaChange>}
 */
export class CcMateriaTsQuotaChangeEvent extends CcEvent {
  static TYPE = 'cc-materia-ts-quota-change';

  /** @param {MateriaTsQuotaChange} detail */
  constructor(detail) {
    super(CcMateriaTsQuotaChangeEvent.TYPE, detail);
  }
}
