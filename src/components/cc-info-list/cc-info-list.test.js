import { expect } from '@open-wc/testing';
import { fixture } from '@open-wc/testing-helpers';
import { html } from 'lit';
import './cc-info-list.js';

describe('cc-info-list', () => {
  it('stacks all rows at the same list width regardless of label length', async () => {
    const list = await fixture(html`
      <cc-info-list>
        <cc-info-row label="Region"><span>Paris</span></cc-info-row>
        <cc-info-row label="Maximum number of simultaneous connections"><span>100</span></cc-info-row>
      </cc-info-list>
    `);
    const [region, connections] = list.querySelectorAll('span');

    list.style.width = '33em';
    const columnStart = region.getBoundingClientRect().left;
    expect(columnStart).to.be.greaterThan(list.getBoundingClientRect().left);
    expect(connections.getBoundingClientRect().left).to.equal(columnStart);

    list.style.width = '32em';
    const listStart = list.getBoundingClientRect().left;
    expect(region.getBoundingClientRect().left).to.equal(listStart);
    expect(connections.getBoundingClientRect().left).to.equal(listStart);
  });

  it('keeps separators between rows when the first row is removed or reinserted', async () => {
    const list = await fixture(html`
      <cc-info-list>
        <cc-info-row label="Region">Paris</cc-info-row>
        <cc-info-row label="Plan">Standard</cc-info-row>
        <cc-info-row label="Storage">12 GB</cc-info-row>
      </cc-info-list>
    `);
    const [region, plan, storage] = list.children;

    expect(getComputedStyle(region).borderTopWidth).to.equal('0px');
    expect(getComputedStyle(plan).borderTopWidth).to.equal('1px');

    region.remove();
    expect(getComputedStyle(plan).borderTopWidth).to.equal('0px');
    expect(getComputedStyle(storage).borderTopWidth).to.equal('1px');

    plan.remove();
    expect(getComputedStyle(storage).borderTopWidth).to.equal('0px');

    list.prepend(region);
    expect(getComputedStyle(region).borderTopWidth).to.equal('0px');
    expect(getComputedStyle(storage).borderTopWidth).to.equal('1px');
  });
});
