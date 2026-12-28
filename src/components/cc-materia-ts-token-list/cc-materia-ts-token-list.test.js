import { DeleteMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/delete-materia-ts-token-command.js';
import { GetMateriaTsInfoCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-info-command.js';
import { GetMateriaTsQuotaBoundsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-quota-bounds-command.js';
import { ListMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/list-materia-ts-token-command.js';
import { UpdateMateriaTsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-command.js';
import { UpdateMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-token-command.js';
import { elementUpdated, expect, fixture, waitUntil } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import { html } from 'lit';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { findActiveElement } from '../../lib/shadow-dom-utils.js';
import {
  CcMateriaTsTokenRenewalPeriodChangeEvent,
  CcMateriaTsTokenRevokeEvent,
  CcMateriaTsTokenTagsUpdateEvent,
} from './cc-materia-ts-token-list.events.js';
import './cc-materia-ts-token-list.smart.js';

const additionalToken = {
  type: 'idle',
  id: 'token_1',
  kind: 'READ',
  name: 'grafana',
  description: 'Dashboards',
  tags: ['prod'],
  labels: { site: 'lyon' },
  status: 'ACTIVE',
  creationDate: '2025-04-16T14:25:00.000Z',
  expirationDate: '2025-05-16T14:25:00.000Z',
  token: 'custom',
};

const loaded = {
  type: 'loaded',
  readToken: 'read',
  writeToken: 'write',
  lastRenewalDate: '2025-04-16T14:25:00.000Z',
  nextRenewalDate: '2025-05-15T14:25:00.000Z',
  renewalPeriod: 1,
  minRenewalPeriod: 1,
  maxRenewalPeriod: 15,
  additionalTokens: [additionalToken],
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

  describe('tags dialog', () => {
    async function openTagsDialog() {
      const component = await fixture(html`<cc-materia-ts-token-list .state=${loaded}></cc-materia-ts-token-list>`);
      const requests = [];
      component.addEventListener('cc-materia-ts-token-tags-update', (event) => requests.push(event.detail));
      component.shadowRoot.querySelector('.token-card__actions cc-button').shadowRoot.querySelector('button').click();
      await elementUpdated(component);
      const input = component.shadowRoot.querySelector('cc-dialog cc-input-text');
      return { component, requests, input };
    }

    it('should request the new tags, wait for the result, then close', async () => {
      const { component, requests, input } = await openTagsDialog();
      expect(input.tags).to.deep.equal(['prod']);
      input.tags = ['prod', 'grafana'];
      await elementUpdated(input);
      component.shadowRoot.querySelector('cc-dialog form').requestSubmit();
      expect(requests).to.deep.equal([{ tokenId: additionalToken.id, tags: ['prod', 'grafana'] }]);

      component.state = { ...loaded, additionalTokens: [{ ...additionalToken, type: 'updating-tags' }] };
      await elementUpdated(component);
      expect(input.readonly).to.equal(true);

      component.state = { ...loaded, additionalTokens: [{ ...additionalToken, tags: ['prod', 'grafana'] }] };
      await elementUpdated(component);
      expect(component.shadowRoot.querySelector('cc-dialog')).to.equal(null);
    });

    it('should refuse more tags than the API accepts', async () => {
      const { component, requests, input } = await openTagsDialog();
      input.tags = Array.from({ length: 21 }, (_, index) => `tag${index}`);
      await elementUpdated(input);
      component.shadowRoot.querySelector('cc-dialog form').requestSubmit();
      await elementUpdated(component);
      expect(requests).to.deep.equal([]);
      expect(input.errorMessage).to.include('20');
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
      {
        id: additionalToken.id,
        kind: 'READ',
        name: additionalToken.name,
        description: additionalToken.description,
        tags: additionalToken.tags,
        labels: additionalToken.labels,
        isManaged: false,
        status: 'ACTIVE',
        createdAt: additionalToken.creationDate,
        expiresAt: additionalToken.expirationDate,
        token: 'custom',
      },
      { kind: 'READ', isManaged: true, status: 'EXPIRED', token: 'replaced' },
      { kind: 'WRITE', isManaged: true, status: 'ACTIVE', token: 'write' },
      { kind: 'READ', isManaged: true, status: 'ACTIVE', token: 'read' },
    ];
    const client = getCcApiClientWithOAuth(context.apiConfig);
    const send = client.send;

    afterEach(() => {
      client.send = send;
    });

    /** @param {{ tokenList?: Array<object>, onUpdate?: (params: object) => Promise<object>, onDelete?: (params: object) => Promise<void>, onTagsUpdate?: (params: object) => Promise<object> }} [options] */
    async function renderSmart({ tokenList = tokens, onUpdate, onDelete, onTagsUpdate } = {}) {
      client.send = async (command) => {
        if (command instanceof DeleteMateriaTsTokenCommand) {
          return onDelete(command.params);
        }
        if (command instanceof UpdateMateriaTsTokenCommand) {
          return onTagsUpdate(command.params);
        }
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

    it('should show the active managed tokens apart from the additional ones, with durations in days', async () => {
      const component = await renderSmart();
      expect(component.state).to.deep.equal(loaded);
    });

    it('should ask for the expired and revoked tokens too', async () => {
      const listParams = [];
      client.send = async (command) => {
        if (command instanceof ListMateriaTsTokenCommand) {
          listParams.push(command.params);
        }
        throw new Error('Stop');
      };
      await fixture(html`
        <cc-smart-container .context=${context}>
          <cc-materia-ts-token-list></cc-materia-ts-token-list>
        </cc-smart-container>
      `);
      expect(listParams).to.deep.equal([
        { ownerId: 'orga_1', addonId: 'addon_1', withExpired: true, withRevoked: true },
      ]);
    });

    it('should show an error when a managed token is missing', async () => {
      const component = await renderSmart({ tokenList: tokens.slice(0, 3) });
      expect(component.state).to.deep.equal({ type: 'error' });
    });

    it('should revoke an additional token and keep it in the list as revoked', async () => {
      const deletes = [];
      const deletion = Promise.withResolvers();
      const component = await renderSmart({
        onDelete: (params) => {
          deletes.push(params);
          return deletion.promise;
        },
      });
      component.dispatchEvent(new CcMateriaTsTokenRevokeEvent(additionalToken.id));
      expect(deletes).to.deep.equal([{ ownerId: 'orga_1', addonId: 'addon_1', tokenId: additionalToken.id }]);
      await waitUntil(() => component.state.additionalTokens[0].type === 'revoking');

      deletion.resolve();
      await waitUntil(() => component.state.additionalTokens[0].status === 'REVOKED');
      expect(component.state.additionalTokens).to.deep.equal([{ ...additionalToken, status: 'REVOKED' }]);
    });

    it('should keep the token active when the revocation fails', async () => {
      const component = await renderSmart({ onDelete: () => Promise.reject(new Error('Revocation refused')) });
      component.dispatchEvent(new CcMateriaTsTokenRevokeEvent(additionalToken.id));
      await waitUntil(() => component.state.additionalTokens[0].type === 'revoking');
      await waitUntil(() => component.state.additionalTokens[0].type === 'idle');
      expect(component.state.additionalTokens).to.deep.equal([additionalToken]);
    });

    it('should replace the tags of an additional token with the ones the API answers', async () => {
      const updates = [];
      const update = Promise.withResolvers();
      const component = await renderSmart({
        onTagsUpdate: (params) => {
          updates.push(params);
          return update.promise;
        },
      });
      component.dispatchEvent(new CcMateriaTsTokenTagsUpdateEvent({ tokenId: additionalToken.id, tags: ['a', 'b'] }));
      expect(updates).to.deep.equal([
        { ownerId: 'orga_1', addonId: 'addon_1', tokenId: additionalToken.id, tags: ['a', 'b'] },
      ]);
      await waitUntil(() => component.state.additionalTokens[0].type === 'updating-tags');

      update.resolve({ ...tokens[0], tags: ['a', 'b'] });
      await waitUntil(() => component.state.additionalTokens[0].type === 'idle');
      expect(component.state.additionalTokens).to.deep.equal([{ ...additionalToken, tags: ['a', 'b'] }]);
    });

    it('should keep the previous tags when the update fails', async () => {
      const component = await renderSmart({ onTagsUpdate: () => Promise.reject(new Error('Update refused')) });
      component.dispatchEvent(new CcMateriaTsTokenTagsUpdateEvent({ tokenId: additionalToken.id, tags: ['a'] }));
      await waitUntil(() => component.state.additionalTokens[0].type === 'updating-tags');
      await waitUntil(() => component.state.additionalTokens[0].type === 'idle');
      expect(component.state.additionalTokens).to.deep.equal([additionalToken]);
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
