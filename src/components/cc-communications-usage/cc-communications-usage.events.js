import { CcEvent } from '../../lib/events.js';

/**
 * @import { CommunicationsUsagePeriod } from './cc-communications-usage.types.js'
 */

/**
 * Dispatched when another period is selected, or to load the current one again after an error.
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
