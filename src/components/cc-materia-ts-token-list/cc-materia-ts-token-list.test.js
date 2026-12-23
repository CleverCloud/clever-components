import { GetMateriaTsInfoCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-info-command.js';
import { GetMateriaTsQuotaBoundsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-quota-bounds-command.js';
import { ListMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/list-materia-ts-token-command.js';
import { UpdateMateriaTsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-command.js';
import { elementUpdated, expect, fixture, waitUntil } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import { html } from 'lit';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { findActiveElement } from '../../lib/shadow-dom-utils.js';
import { CcMateriaTsTokenRenewalPeriodChangeEvent } from './cc-materia-ts-token-list.events.js';
import './cc-materia-ts-token-list.smart.js';

const loaded = {
  type: 'loaded',
  readToken: 'read',
  writeToken: 'write',
  lastRenewalDate: '2025-04-16T14:25:00.000Z',
  nextRenewalDate: '2025-05-15T14:25:00.000Z',
  renewalPeriod: 1,
  minRenewalPeriod: 1,
  maxRenewalPeriod: 15,
};

describe('cc-materia-ts-token-list', () => {
  describe('renewal period dialog', () => {
    async function openDialog() {
      const component = await fixture(html`<cc-materia-ts-token-list .state=${loaded}></cc-materia-ts-token-list>`);
      const requests = [];
      component.addEventListener('cc-materia-ts-token-renewal-period-change', (event) => requests.push(event.detail));
      const opener = component.shadowRoot.querySelector('cc-button').shadowRoot.querySelector('button');
      opener.focus();
      await sendKeys({ press: 'Enter' });
      await elementUpdated(component);
      const input = component.shadowRoot.querySelector('cc-input-number');
      return { component, requests, opener, input };
    }

    it('should request the new period, wait for the result, then close and restore focus', async () => {
      const { component, requests, opener, input } = await openDialog();
      expect(input.value).to.equal(1);
      input.value = 7;
      await elementUpdated(input);
      input.focus();
      await sendKeys({ press: 'Enter' });
      expect(requests).to.deep.equal([7]);

      component.state = { ...loaded, type: 'updating-renewal-period' };
      await elementUpdated(component);
      expect(input.readonly).to.equal(true);
      await sendKeys({ press: 'Escape' });
      expect(component.shadowRoot.querySelector('cc-dialog').open).to.equal(true);

      component.state = { ...loaded, renewalPeriod: 7 };
      await elementUpdated(component);
      expect(component.shadowRoot.querySelector('cc-dialog')).to.equal(null);
      expect(findActiveElement()).to.equal(opener);
    });

    it('should refuse a period out of bounds', async () => {
      const { requests, input } = await openDialog();
      input.value = 16;
      await elementUpdated(input);
      input.focus();
      await sendKeys({ press: 'Enter' });
      await elementUpdated(input);
      expect(requests).to.deep.equal([]);
      expect(input.errorMessage).to.include('15');
    });
  });

  describe('smart component', () => {
    const context = {
      apiConfig: { API_HOST: 'https://materia-ts.example.com' },
      ownerId: 'orga_1',
      addonId: 'addon_1',
    };
    const info = {
      tokenRenewalPeriod: 'P1D',
      lastTokenRenewalAt: loaded.lastRenewalDate,
      nextTokenRenewalAt: loaded.nextRenewalDate,
    };
    const tokens = [
      { kind: 'READ', isManaged: false, token: 'custom' },
      { kind: 'WRITE', isManaged: true, token: 'write' },
      { kind: 'READ', isManaged: true, token: 'read' },
    ];
    const client = getCcApiClientWithOAuth(context.apiConfig);
    const send = client.send;

    afterEach(() => {
      client.send = send;
    });

    /** @param {{ tokenList?: Array<object>, onUpdate?: (params: object) => Promise<object> }} [options] */
    async function renderSmart({ tokenList = tokens, onUpdate } = {}) {
      client.send = async (command) => {
        if (command instanceof GetMateriaTsInfoCommand) {
          return info;
        }
        if (command instanceof ListMateriaTsTokenCommand) {
          return tokenList;
        }
        if (command instanceof GetMateriaTsQuotaBoundsCommand) {
          return { tokenRenewalPeriod: { min: 'PT24H', max: 'PT360H', default: 'P1D' } };
        }
        if (command instanceof UpdateMateriaTsCommand) {
          return onUpdate(command.params);
        }
        throw new Error('Unexpected command');
      };
      const container = await fixture(html`
        <cc-smart-container .context=${context}>
          <cc-materia-ts-token-list></cc-materia-ts-token-list>
        </cc-smart-container>
      `);
      const component = container.querySelector('cc-materia-ts-token-list');
      await waitUntil(() => component.state.type !== 'loading');
      return component;
    }

    it('should only show the managed tokens, with durations in days', async () => {
      const component = await renderSmart();
      expect(component.state).to.deep.equal(loaded);
    });

    it('should show an error when a managed token is missing', async () => {
      const component = await renderSmart({ tokenList: tokens.slice(0, 2) });
      expect(component.state).to.deep.equal({ type: 'error' });
    });

    it('should save the period once and refresh the renewal dates from the response', async () => {
      const updates = [];
      const update = Promise.withResolvers();
      const component = await renderSmart({
        onUpdate: (params) => {
          updates.push(params);
          return update.promise;
        },
      });
      component.dispatchEvent(new CcMateriaTsTokenRenewalPeriodChangeEvent(7));
      component.dispatchEvent(new CcMateriaTsTokenRenewalPeriodChangeEvent(7));
      expect(updates).to.deep.equal([{ ownerId: 'orga_1', addonId: 'addon_1', tokenRenewalPeriod: 7 * 86_400_000 }]);
      expect(component.state.type).to.equal('updating-renewal-period');

      const nextRenewalDate = '2025-05-09T14:25:00.000Z';
      update.resolve({ ...info, tokenRenewalPeriod: 'PT168H', nextTokenRenewalAt: nextRenewalDate });
      await waitUntil(() => component.state.type === 'loaded');
      expect(component.state).to.deep.equal({ ...loaded, renewalPeriod: 7, nextRenewalDate });
    });

    it('should restore the previous period when the update fails', async () => {
      const component = await renderSmart({ onUpdate: () => Promise.reject(new Error('Update refused')) });
      component.dispatchEvent(new CcMateriaTsTokenRenewalPeriodChangeEvent(7));
      expect(component.state.type).to.equal('updating-renewal-period');
      await waitUntil(() => component.state.type === 'loaded');
      expect(component.state).to.deep.equal(loaded);
    });
  });
});
