import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-link/cc-link.js';
import '../cc-product-feature-list/cc-product-feature-list.js';
import './cc-info-list.js';

export default {
  tags: ['autodocs'],
  title: '🧬 Molecules/<cc-info-list>',
  component: 'cc-info-list',
};

const conf = {
  component: 'cc-info-list',
};

export const defaultStory = makeStory(conf, {
  items: [
    {
      // language=HTML
      innerHTML: `
        <cc-info-row label="Region">Paris, France</cc-info-row>
        <cc-info-row label="Plan"><cc-product-feature-value>Standard</cc-product-feature-value></cc-info-row>
        <cc-info-row label="Traffic">
          <cc-product-feature-list features='[
            {"label": "Inbound", "value": "1.2 GB"},
            {"label": "Outbound", "value": "0 B"}
          ]'></cc-product-feature-list>
        </cc-info-row>
        <cc-info-row label="Billing">
          <p>See the <cc-link href="https://www.clever-cloud.com/pricing/">pricing page</cc-link> for details.</p>
        </cc-info-row>
      `,
    },
  ],
});

export const withSingleRow = makeStory(conf, {
  items: [{ innerHTML: '<cc-info-row label="Region">Paris, France</cc-info-row>' }],
});
