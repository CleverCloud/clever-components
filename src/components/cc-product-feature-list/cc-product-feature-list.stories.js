import { makeStory } from '../../stories/lib/make-story.js';
import './cc-product-feature-list.js';

export default {
  tags: ['autodocs'],
  title: '🧬 Molecules/<cc-product-feature-list>',
  component: 'cc-product-feature-list',
};

const conf = { component: 'cc-product-feature-list' };

const traffic = [
  { label: 'Inbound', value: '1.2 GB' },
  { label: 'Outbound', value: '0 B' },
];

export const defaultStory = makeStory(conf, {
  items: [{ features: traffic }],
});

export const withLongLabelAndValue = makeStory(conf, {
  items: [
    {
      features: [
        { label: 'Memory', value: '4 GB' },
        { label: 'Maximum number of simultaneous connections', value: 'Unlimited with a dedicated plan' },
      ],
    },
  ],
});

export const skeleton = makeStory(conf, {
  items: [{ skeleton: true, features: traffic }],
});
