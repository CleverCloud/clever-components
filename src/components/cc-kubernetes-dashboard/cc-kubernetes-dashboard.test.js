import { DeleteKubernetesClusterCommand } from '@clevercloud/client/cc-api-commands/kubernetes/delete-kubernetes-cluster-command.js';
import { GetKubernetesClusterCommand } from '@clevercloud/client/cc-api-commands/kubernetes/get-kubernetes-cluster-command.js';
import { GetKubernetesKubeconfigPresignedUrlCommand } from '@clevercloud/client/cc-api-commands/kubernetes/get-kubernetes-kubeconfig-presigned-url-command.js';
import { elementUpdated, expect, fixture, oneEvent, waitUntil } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import { html } from 'lit';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { findActiveElement } from '../../lib/shadow-dom-utils.js';
import { CcKubernetesClusterDeleteEvent } from './cc-kubernetes-dashboard.events.js';
import './cc-kubernetes-dashboard.smart.js';

const cluster = {
  id: 'kubernetes_1',
  name: 'staging',
  status: 'ACTIVE',
  version: '1.33.4',
  createdAt: '2025-08-06T15:03:00Z',
};

const context = {
  apiConfig: { API_HOST: 'https://kubernetes.example.com' },
  ownerId: 'orga_1',
  kubernetesId: cluster.id,
  productStatus: 'Beta',
};

async function openDeleteDialog(dashboard) {
  const root = dashboard.shadowRoot;
  const opener = root.querySelector('cc-button[danger]').shadowRoot.querySelector('button');
  opener.focus();
  await sendKeys({ press: 'Enter' });
  await elementUpdated(dashboard);
  const form = root.querySelector('cc-dialog-confirm-form');
  const input = form.shadowRoot.querySelector('cc-input-text');
  return { opener, form, input };
}

describe('cc-kubernetes-dashboard', () => {
  it('requires the exact name and restores focus and an empty form after a failed deletion', async () => {
    const state = { type: 'loaded', id: cluster.id, name: cluster.name };
    const dashboard = await fixture(
      html`<cc-kubernetes-dashboard .dangerZoneState=${state}></cc-kubernetes-dashboard>`,
    );
    const requests = [];
    dashboard.addEventListener('cc-kubernetes-cluster-delete', (event) => requests.push(event.detail));
    const { opener, form, input } = await openDeleteDialog(dashboard);
    input.focus();
    await sendKeys({ type: 'wrong' });
    await sendKeys({ press: 'Enter' });
    await elementUpdated(input);
    expect(input.errorMessage).to.include(cluster.name);
    expect(requests).to.deep.equal([]);

    input.value = cluster.name;
    await sendKeys({ press: 'Enter' });
    expect(requests).to.deep.equal([cluster.id]);
    dashboard.dangerZoneState = { ...state, type: 'deleting' };
    await elementUpdated(dashboard);
    expect(form.waiting).to.equal(true);
    await sendKeys({ press: 'Escape' });
    expect(dashboard.shadowRoot.querySelector('cc-dialog').open).to.equal(true);

    dashboard.dangerZoneState = state;
    await elementUpdated(dashboard);
    expect(dashboard.shadowRoot.querySelector('cc-dialog')).to.equal(null);
    expect(findActiveElement()).to.equal(opener);
    expect((await openDeleteDialog(dashboard)).input.value).to.equal('');
  });

  describe('smart component', () => {
    const client = getCcApiClientWithOAuth(context.apiConfig);
    const send = client.send;

    afterEach(() => {
      client.send = send;
    });

    async function renderDashboard() {
      const container = await fixture(html`
        <cc-smart-container .context=${context}>
          <cc-kubernetes-dashboard></cc-kubernetes-dashboard>
        </cc-smart-container>
      `);
      const dashboard = container.querySelector('cc-kubernetes-dashboard');
      await waitUntil(() => dashboard.infoState.type !== 'loading');
      return dashboard;
    }

    it('loads the cluster once and shows the information before kubeconfig is ready', async () => {
      const config = Promise.withResolvers();
      const requests = [];
      client.send = async (command) => {
        requests.push(command.constructor);
        return command instanceof GetKubernetesClusterCommand ? cluster : config.promise;
      };
      const dashboard = await renderDashboard();
      expect(requests).to.deep.equal([GetKubernetesClusterCommand, GetKubernetesKubeconfigPresignedUrlCommand]);
      expect(dashboard.headerState.type).to.equal('loading');
      expect(dashboard.dangerZoneState.type).to.equal('loaded');
      const rows = dashboard.shadowRoot.querySelectorAll('cc-info-row');
      expect(Array.from(rows, (row) => row.label)).to.deep.equal(['Version', 'Creation date']);
      expect(rows[0].textContent.trim()).to.equal(cluster.version);
      expect(rows[1].textContent).to.include('2025');

      const url = 'https://example.com/kubeconfig';
      config.resolve({ url });
      await waitUntil(() => dashboard.headerState.type === 'loaded');
      const header = dashboard.shadowRoot.querySelector('cc-addon-header');
      expect(header.state.deploymentStatus).to.equal('active');
      expect(header.state.productStatus).to.equal('Beta');
      expect(header.state.zone.city).to.equal('Paris');
      expect(header.state.configLink).to.deep.equal({ href: url, fileName: 'kubeconfig.yaml' });
    });

    it('shows pending upgrades and stops refreshing kubeconfig on disconnect', async () => {
      let configSignal;
      client.send = async (command, { signal }) => {
        if (command instanceof GetKubernetesClusterCommand) {
          return { ...cluster, status: 'TO_UPGRADE' };
        }
        configSignal = signal;
        return { url: 'https://example.com/kubeconfig' };
      };
      const dashboard = await renderDashboard();
      await waitUntil(() => dashboard.headerState.type === 'loaded');
      expect(dashboard.headerState.deploymentStatus).to.equal('updating');
      dashboard.closest('cc-smart-container').remove();
      expect(configSignal.aborted).to.equal(true);
    });

    it('keeps cluster information available if the kubeconfig download fails', async () => {
      client.send = async (command) => {
        if (command instanceof GetKubernetesClusterCommand) {
          return cluster;
        }
        throw new Error('Kubeconfig unavailable');
      };
      const dashboard = await renderDashboard();
      await waitUntil(() => dashboard.headerState.type === 'error');
      expect(dashboard.infoState.type).to.equal('loaded');
      expect(dashboard.dangerZoneState.type).to.equal('loaded');
    });

    it('rejects stale and duplicate delete requests and notifies the host only after acceptance', async () => {
      const deletion = Promise.withResolvers();
      let deleteCount = 0;
      client.send = async (command) => {
        if (command instanceof DeleteKubernetesClusterCommand) {
          deleteCount++;
          return deletion.promise;
        }
        return command instanceof GetKubernetesClusterCommand ? cluster : { url: 'https://example.com/kubeconfig' };
      };
      const dashboard = await renderDashboard();
      dashboard.dispatchEvent(new CcKubernetesClusterDeleteEvent('kubernetes_other'));
      expect(deleteCount).to.equal(0);
      const accepted = oneEvent(dashboard, 'cc-kubernetes-cluster-was-deleted');
      dashboard.dispatchEvent(new CcKubernetesClusterDeleteEvent(cluster.id));
      dashboard.dispatchEvent(new CcKubernetesClusterDeleteEvent(cluster.id));
      expect(deleteCount).to.equal(1);
      expect(dashboard.dangerZoneState.type).to.equal('deleting');
      deletion.resolve();
      expect((await accepted).detail).to.equal(cluster.id);
      await elementUpdated(dashboard);
      expect(dashboard.shadowRoot.querySelector('cc-button[danger]')).to.equal(null);
    });
  });
});
