import { expect } from '@open-wc/testing';
import { fixture } from '@open-wc/testing-helpers';
import { html } from 'lit';
import './cc-product-feature-list.js';

const features = [
  { label: 'Inbound', value: '1.2 GB' },
  { label: 'Outbound', value: '0 B' },
];

describe('cc-product-feature-list', () => {
  it('keeps label and value pairs in order in one description list', async () => {
    const list = await fixture(html`<cc-product-feature-list .features=${features}></cc-product-feature-list>`);
    const pairs = () =>
      Array.from(list.shadowRoot.querySelectorAll('dl > div'), (group) => ({
        label: group.querySelector('dt').textContent,
        value: group.querySelector('dd cc-product-feature-value').textContent,
      }));

    expect(list.shadowRoot.querySelectorAll('dl')).to.have.length(1);
    expect(pairs()).to.deep.equal(features);

    list.features = [{ label: 'Sent', value: '0 B' }];
    await list.updateComplete;
    expect(pairs()).to.deep.equal(list.features);
  });

  it('toggles placeholders for all labels and values together', async () => {
    const list = await fixture(
      html`<cc-product-feature-list skeleton .features=${features}></cc-product-feature-list>`,
    );
    const labels = () => list.shadowRoot.querySelectorAll('dt.skeleton');
    const values = () => list.shadowRoot.querySelectorAll('cc-product-feature-value[skeleton]');

    expect(labels()).to.have.length(features.length);
    expect(values()).to.have.length(features.length);

    list.skeleton = false;
    await list.updateComplete;
    expect(labels()).to.have.length(0);
    expect(values()).to.have.length(0);
  });
});
