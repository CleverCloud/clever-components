import { CcEvent } from '../../lib/events.js';

/**
 * Dispatched when the next page of campaigns is requested.
 * @extends {CcEvent}
 */
export class CcCommunicationsCampaignsLoadMoreEvent extends CcEvent {
  static TYPE = 'cc-communications-campaigns-load-more';

  constructor() {
    super(CcCommunicationsCampaignsLoadMoreEvent.TYPE);
  }
}
