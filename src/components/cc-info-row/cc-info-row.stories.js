import { makeStory } from '../../stories/lib/make-story.js';
import '../cc-button/cc-button.js';
import '../cc-clipboard/cc-clipboard.js';
import '../cc-info-list/cc-info-list.js';
import '../cc-input-text/cc-input-text.js';
import './cc-info-row.js';

export default {
  tags: ['autodocs'],
  title: '🧬 Molecules/<cc-info-row>',
  component: 'cc-info-row',
};

const conf = {
  component: 'cc-info-list',
};

export const defaultStory = makeStory(conf, {
  items: [
    {
      // language=HTML
      innerHTML: `
        <cc-info-row label="Created on">June 10, 2025</cc-info-row>
        <cc-info-row label="Version">2.1.0 <cc-button outlined>Update version</cc-button></cc-info-row>
        <cc-info-row label="Subnet">10.0.0.0/24 <cc-clipboard value="10.0.0.0/24"></cc-clipboard></cc-info-row>
        <cc-info-row label="Password">
          <cc-input-text label="Password" hidden-label secret clipboard readonly value="example"></cc-input-text>
        </cc-info-row>
      `,
    },
  ],
});

export const withCenteredAlignment = makeStory(conf, {
  // language=CSS
  css: `
    cc-info-list {
      --cc-info-row-align: center;
    }
  `,
  items: [
    {
      // language=HTML
      innerHTML: `
        <cc-info-row label="Version">2.1.0 <cc-button outlined>Update version</cc-button></cc-info-row>
        <cc-info-row label="Password">
          <cc-input-text label="Password" hidden-label secret clipboard readonly value="example"></cc-input-text>
        </cc-info-row>
      `,
    },
  ],
});

export const withLongLabelAndValue = makeStory(conf, {
  items: [
    {
      // language=HTML
      innerHTML: `
        <cc-info-row label="Hostname of the primary database in the production cluster">
          primary-database-production-europe-west-1.example.com
        </cc-info-row>
      `,
    },
  ],
});
