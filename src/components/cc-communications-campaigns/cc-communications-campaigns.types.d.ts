import { CommunicationsChannelCode } from '../cc-communications-dashboard/cc-communications-dashboard.types.js';

export type CommunicationsCampaignsState =
  | CommunicationsCampaignsStateLoading
  | CommunicationsCampaignsStateError
  | CommunicationsCampaignsStateLoaded
  | CommunicationsCampaignsStateLoadingMore
  | CommunicationsCampaignsStateLoadMoreError;

export interface CommunicationsCampaignsStateLoading {
  type: 'loading';
}

export interface CommunicationsCampaignsStateError {
  type: 'error';
}

export interface CommunicationsCampaignsStateLoaded {
  type: 'loaded';
  /** Newest first. */
  campaigns: Array<CommunicationsCampaign>;
  /** Whether another page can be loaded. */
  hasMore: boolean;
}

/** The next page is being loaded: the campaigns already loaded stay displayed. */
export interface CommunicationsCampaignsStateLoadingMore {
  type: 'loading-more';
  campaigns: Array<CommunicationsCampaign>;
  hasMore: true;
}

/** The next page could not be loaded: the campaigns already loaded stay displayed and loading can be tried again. */
export interface CommunicationsCampaignsStateLoadMoreError {
  type: 'load-more-error';
  campaigns: Array<CommunicationsCampaign>;
  hasMore: true;
}

export interface CommunicationsCampaign {
  id: string;
  templateKey: string;
  category: string;
  channels: Array<CommunicationsChannelCode>;
  /** The state of the campaign, as the API names it. */
  state: string;
  /** RFC 3339 date. */
  createdAt: string;
  messages: {
    pending: number;
    sent: number;
    failed: number;
  };
}
