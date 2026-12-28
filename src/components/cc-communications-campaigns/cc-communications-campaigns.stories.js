import { makeStory, storyWait } from '../../stories/lib/make-story.js';
import './cc-communications-campaigns.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-communications-campaigns>',
  component: 'cc-communications-campaigns',
};

const conf = { component: 'cc-communications-campaigns' };

/**
 * @import { CcCommunicationsCampaigns } from './cc-communications-campaigns.js'
 * @import { CommunicationsCampaign } from './cc-communications-campaigns.types.js'
 */

/** @type {Array<CommunicationsCampaign>} */
const campaigns = [
  {
    id: 'campaign_00000000-0000-4000-8000-000000000005',
    templateKey: 'monthly-newsletter',
    category: 'newsletter',
    channels: ['email', 'notice'],
    state: 'RUNNING',
    createdAt: '2026-12-28T08:30:00Z',
    messages: { pending: 420, sent: 1580, failed: 0 },
  },
  {
    id: 'campaign_00000000-0000-4000-8000-000000000004',
    templateKey: 'maintenance-announcement',
    category: 'operations',
    channels: ['email', 'webhook', 'console_notification'],
    state: 'CLOSED',
    createdAt: '2026-12-20T14:00:00Z',
    messages: { pending: 0, sent: 120, failed: 2 },
  },
  {
    id: 'campaign_00000000-0000-4000-8000-000000000003',
    templateKey: 'security-update',
    category: 'security',
    channels: ['chat'],
    state: 'CLOSED',
    createdAt: '2026-12-02T09:15:00Z',
    messages: { pending: 0, sent: 48, failed: 0 },
  },
];

export const defaultStory = makeStory(conf, {
  items: [{ state: { type: 'loaded', campaigns, hasMore: false } }],
});

export const dataLoadedWithMoreToLoad = makeStory(conf, {
  items: [{ state: { type: 'loaded', campaigns, hasMore: true } }],
});

export const dataLoadedWithManyCampaigns = makeStory(conf, {
  items: [
    {
      state: {
        type: 'loaded',
        campaigns: [...campaigns, ...campaigns, ...campaigns].map((campaign, index) => ({
          ...campaign,
          id: `${campaign.id}-${index}`,
        })),
        hasMore: true,
      },
    },
  ],
});

export const empty = makeStory(conf, {
  items: [{ state: { type: 'loaded', campaigns: [], hasMore: false } }],
});

export const skeleton = makeStory(conf, {
  items: [{ state: { type: 'loading' } }],
});

export const waitingWithMoreCampaigns = makeStory(conf, {
  items: [{ state: { type: 'loading-more', campaigns, hasMore: true } }],
});

export const error = makeStory(conf, {
  items: [{ state: { type: 'error' } }],
});

export const errorWithLoadMore = makeStory(conf, {
  items: [{ state: { type: 'load-more-error', campaigns, hasMore: true } }],
});

export const simulationsWithLoadMore = makeStory(conf, {
  items: [{ state: { type: 'loaded', campaigns, hasMore: true } }],
  simulations: [
    storyWait(
      2000,
      /** @param {Array<CcCommunicationsCampaigns>} components */
      ([component]) => {
        component.state = { type: 'loading-more', campaigns, hasMore: true };
      },
    ),
    storyWait(
      2000,
      /** @param {Array<CcCommunicationsCampaigns>} components */
      ([component]) => {
        component.state = { type: 'loaded', campaigns, hasMore: false };
      },
    ),
  ],
});
