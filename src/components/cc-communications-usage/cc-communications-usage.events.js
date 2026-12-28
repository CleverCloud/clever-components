import { CcEvent } from '../../lib/events.js';

/**
 * @import { CommunicationsUsagePeriod } from './cc-communications-usage.types.js'
 */

/**
 * Dispatched when another period is selected.
 * @extends {CcEvent<CommunicationsUsagePeriod>}
 */
export class CcCommunicationsUsagePeriodChangeEvent extends CcEvent {
  static TYPE = 'cc-communications-usage-period-change';

  /**
   * @param {CommunicationsUsagePeriod} detail
   */
  constructor(detail) {
    super(CcCommunicationsUsagePeriodChangeEvent.TYPE, detail);
  }
}
