import { makeStory } from '../../stories/lib/make-story.js';
import './cc-product-feature-value.js';

export default {
  tags: ['autodocs'],
  title: '🧬 Atoms/<cc-product-feature-value>',
  component: 'cc-product-feature-value',
};

const conf = {
  component: 'cc-product-feature-value',
  displayMode: 'flex-wrap',
};

export const defaultStory = makeStory(conf, {
  items: [{ innerHTML: 'Standard' }, { innerHTML: '4 GB' }, { innerHTML: '0' }],
});

export const withLongValue = makeStory(conf, {
  items: [{ innerHTML: 'Unlimited with a dedicated plan' }],
});

export const skeleton = makeStory(conf, {
  items: [{ skeleton: true, innerHTML: 'Standard' }],
});
