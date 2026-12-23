import { elementUpdated, expect, fixture } from '@open-wc/testing';
import { html } from 'lit';
import './cc-network-group-dashboard.js';

const group = { id: 'ng_1', name: 'Staging', subnet: '10.0.0.0/16', lastIp: '10.0.0.1' };

describe('cc-network-group-dashboard', () => {
  it('only offers real addresses for copying, including during deletion', async () => {
    const dashboard = await fixture(html`<cc-network-group-dashboard></cc-network-group-dashboard>`);
    const addresses = () => Array.from(dashboard.shadowRoot.querySelectorAll('cc-clipboard'), (button) => button.value);
    expect(addresses()).to.deep.equal([]);

    dashboard.state = { type: 'loaded', ...group };
    await elementUpdated(dashboard);
    expect(addresses()).to.deep.equal([group.subnet, group.lastIp]);

    dashboard.state = { type: 'deleting', ...group };
    await elementUpdated(dashboard);
    expect(addresses()).to.deep.equal([group.subnet, group.lastIp]);
  });

  it('omits missing fields but keeps zero member and peer counts', async () => {
    const state = {
      type: 'loaded',
      id: group.id,
      name: group.name,
      description: '',
      numberOfMembers: 0,
      numberOfPeers: 0,
    };
    const dashboard = await fixture(html`<cc-network-group-dashboard .state=${state}></cc-network-group-dashboard>`);
    const rows = dashboard.shadowRoot.querySelectorAll('cc-info-row');
    expect(Array.from(rows, (row) => row.textContent.trim())).to.deep.equal(['0', '0']);
  });
});
