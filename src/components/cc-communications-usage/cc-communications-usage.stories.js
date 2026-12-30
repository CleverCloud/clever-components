import { makeStory, storyWait } from '../../stories/lib/make-story.js';
import './cc-communications-usage.js';
import { changeQuotas, createUsage } from './communications-usage.fixtures.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-communications-usage>',
  component: 'cc-communications-usage',
};

const conf = { component: 'cc-communications-usage' };

/**
 * @import { CcCommunicationsUsage } from './cc-communications-usage.js'
 */

export const defaultStory = makeStory(conf, {
  items: [{ state: { type: 'loaded', period: 'day', usage: createUsage('day') } }],
});

export const dataLoadedWithWeek = makeStory(conf, {
  items: [{ state: { type: 'loaded', period: 'week', usage: createUsage('week') } }],
});

export const dataLoadedWithMonth = makeStory(conf, {
  items: [{ state: { type: 'loaded', period: 'month', usage: createUsage('month') } }],
});

export const dataLoadedWithNearQuota = makeStory(conf, {
  docs: 'Quotas get their warning look from 80 %: the first one is exactly at 80 %.',
  items: [
    {
      state: {
        type: 'loaded',
        period: 'day',
        usage: createUsage('day', {
          quotas: changeQuotas({
            emailsPerHour: [1600, 2000],
            webhooksPerDay: [9500, 10000],
            sendsPerHour: [599, 600],
          }),
        }),
      },
    },
  ],
});

export const dataLoadedWithOverQuota = makeStory(conf, {
  docs: 'Quotas get their error look from 100 %. The used count may exceed the limit when the limit was lowered since.',
  items: [
    {
      state: {
        type: 'loaded',
        period: 'day',
        usage: createUsage('day', {
          quotas: changeQuotas({ emailsPerDay: [25000, 20000], chatsPerHour: [500, 500], sendsPerDay: [6001, 6000] }),
        }),
      },
    },
  ],
});

export const dataLoadedWithZeroLimit = makeStory(conf, {
  docs: 'A limit of 0 allows nothing. It is an error if something was used anyway.',
  items: [
    {
      state: {
        type: 'loaded',
        period: 'day',
        usage: createUsage('day', { quotas: changeQuotas({ webhooksPerHour: [0, 0], chatsPerDay: [3, 0] }) }),
      },
    },
  ],
});

export const emptyWithNoUsage = makeStory(conf, {
  items: [{ state: { type: 'loaded', period: 'week', usage: createUsage('week', { empty: true }) } }],
});

export const skeleton = makeStory(conf, {
  items: [{ state: { type: 'loading', period: 'day' } }],
});

export const updatingWithPeriodChange = makeStory(conf, {
  docs: 'A new period was selected: the figures of the previous one stay displayed until the new ones arrive.',
  items: [{ state: { type: 'reloading', period: 'week', usage: createUsage('day') } }],
});

export const error = makeStory(conf, {
  items: [{ state: { type: 'error', period: 'day' } }],
});

export const simulationsWithPeriodChange = makeStory(conf, {
  items: [{ state: { type: 'loaded', period: 'day', usage: createUsage('day') } }],
  simulations: [
    storyWait(
      2000,
      /** @param {Array<CcCommunicationsUsage>} components */
      ([component]) => {
        component.state = { type: 'reloading', period: 'week', usage: createUsage('day') };
      },
    ),
    storyWait(
      2000,
      /** @param {Array<CcCommunicationsUsage>} components */
      ([component]) => {
        component.state = { type: 'loaded', period: 'week', usage: createUsage('week') };
      },
    ),
  ],
});
