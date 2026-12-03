import { CcEvent } from '../../lib/events.js';

/**
 * @import { VirtualizerRange } from './cc-virtualizer.types.js'
 */

/**
 * Dispatched when the visible items change.
 * @extends {CcEvent<VirtualizerRange>}
 */
export class CcVirtualizerRangeChangeEvent extends CcEvent {
  static TYPE = 'cc-virtualizer-range-change';

  /**
   * @param {VirtualizerRange} detail
   */
  constructor(detail) {
    super(CcVirtualizerRangeChangeEvent.TYPE, detail);
  }
}

/**
 * Dispatched when the scroll position gets pinned or released. The detail is whether it is pinned.
 * @extends {CcEvent<boolean>}
 */
export class CcVirtualizerPinChangeEvent extends CcEvent {
  static TYPE = 'cc-virtualizer-pin-change';

  /**
   * @param {boolean} detail
   */
  constructor(detail) {
    super(CcVirtualizerPinChangeEvent.TYPE, detail);
  }
}
