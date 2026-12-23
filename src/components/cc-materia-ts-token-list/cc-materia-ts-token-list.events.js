import { CcEvent } from '../../lib/events.js';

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
