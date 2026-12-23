import { GetAddonCommand } from '@clevercloud/client/cc-api-commands/addon/get-addon-command.js';
import { UpdateAddonCommand } from '@clevercloud/client/cc-api-commands/addon/update-addon-command.js';
import { GetMateriaTsInfoCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-info-command.js';
import { GetMateriaTsQuotaBoundsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-quota-bounds-command.js';
import { GetMateriaTsUsageCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-usage-command.js';
import { UpdateMateriaTsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-command.js';
import { ListTagCommand } from '@clevercloud/client/cc-api-commands/tag/list-tag-command.js';
import { GetZoneCommand } from '@clevercloud/client/cc-api-commands/zone/get-zone-command.js';
import { elementUpdated, expect, fixture, waitUntil } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import { html } from 'lit';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { findActiveElement } from '../../lib/shadow-dom-utils.js';
import { CcAddonNameChangeEvent } from '../cc-addon-admin/cc-addon-admin.events.js';
import './cc-materia-ts-dashboard.smart.js';

const bounds = {
  maxActiveSeries: { min: 100, max: 1_000_000, default: 10_000 },
  maxPointsPerDay: { min: 1, max: 50_000_000, default: 86_400 },
};

const loadedInfo = {
  type: 'loaded',
  version: '3.4.1',
  creationDate: '2025-04-16T12:25:00Z',
  grafanaUrl: null,
  activeSeries: { used: 6565, limit: 10_000, bounds: { min: 100, max: 1_000_000 } },
  pointsPerDay: { used: null, limit: 50_000_000, bounds: { min: 1, max: 50_000_000 } },
};

async function openQuotaDialog(dashboard, index) {
  const configureButtons = dashboard.shadowRoot.querySelectorAll('cc-info-row cc-button');
  const opener = configureButtons[index].shadowRoot.querySelector('button');
  opener.focus();
  await sendKeys({ press: 'Enter' });
  await elementUpdated(dashboard);
  return { opener, input: dashboard.shadowRoot.querySelector('cc-input-number') };
}

describe('cc-materia-ts-dashboard', () => {
  it('only requests a limit within the bounds, then closes the dialog and restores focus', async () => {
    const dashboard = await fixture(html`<cc-materia-ts-dashboard .infoState=${loadedInfo}></cc-materia-ts-dashboard>`);
    const requests = [];
    dashboard.addEventListener('cc-materia-ts-quota-change', (event) => requests.push(event.detail));
    const { opener, input } = await openQuotaDialog(dashboard, 0);
    expect(input.value).to.equal(10_000);

    input.value = 99;
    await elementUpdated(input);
    input.focus();
    await sendKeys({ press: 'Enter' });
    await elementUpdated(input);
    expect(input.errorMessage).to.include('100');
    expect(requests).to.deep.equal([]);

    input.value = 200.5;
    await elementUpdated(input);
    await sendKeys({ press: 'Enter' });
    await elementUpdated(input);
    expect(input.errorMessage).to.equal('Enter a whole number.');
    expect(requests).to.deep.equal([]);

    input.value = 20_000;
    await elementUpdated(input);
    await sendKeys({ press: 'Enter' });
    expect(requests).to.deep.equal([{ quota: 'activeSeries', limit: 20_000 }]);

    dashboard.infoState = { ...loadedInfo, type: 'updating-quota', updatingQuota: 'activeSeries' };
    await elementUpdated(dashboard);
    await sendKeys({ press: 'Escape' });
    expect(dashboard.shadowRoot.querySelector('cc-dialog').open).to.equal(true);

    dashboard.infoState = loadedInfo;
    await elementUpdated(dashboard);
    expect(dashboard.shadowRoot.querySelector('cc-dialog')).to.equal(null);
    expect(findActiveElement()).to.equal(opener);
  });

  it('exposes the usage of each quota with a meter, except when it is unknown', async () => {
    const dashboard = await fixture(html`<cc-materia-ts-dashboard .infoState=${loadedInfo}></cc-materia-ts-dashboard>`);
    const [activeSeries, pointsPerDay] = dashboard.shadowRoot.querySelectorAll('meter');
    expect(activeSeries.value).to.equal(6565);
    expect(activeSeries.max).to.equal(10_000);
    expect(activeSeries.getAttribute('aria-hidden')).to.equal('false');
    expect(pointsPerDay.value).to.equal(0);
    expect(pointsPerDay.max).to.equal(50_000_000);
    expect(pointsPerDay.getAttribute('aria-hidden')).to.equal('true');
  });

  it('warns about a quota from 90% of its limit', async () => {
    const dashboard = await fixture(html`
      <cc-materia-ts-dashboard
        .infoState=${{
          ...loadedInfo,
          activeSeries: { ...loadedInfo.activeSeries, used: 8999 },
          pointsPerDay: { ...loadedInfo.pointsPerDay, used: 45_000_000 },
        }}
      ></cc-materia-ts-dashboard>
    `);
    const [activeSeries, pointsPerDay] = Array.from(dashboard.shadowRoot.querySelectorAll('.quota')).map((quota) =>
      quota.closest('cc-info-row'),
    );
    expect(activeSeries.querySelector('.quota-warning')).to.equal(null);
    expect(pointsPerDay.querySelector('.quota-warning').textContent).to.equal('You need to wait 24h or upgrade');
  });

  describe('smart component', () => {
    const context = {
      apiConfig: { API_HOST: 'https://materia-ts.example.com' },
      ownerId: 'orga_1',
      addonId: 'addon_1',
      productStatus: 'Beta',
    };
    const client = getCcApiClientWithOAuth(context.apiConfig);
    const send = client.send;
    const materiaTs = {
      maxActiveSeries: 10_000,
      maxPointsPerDay: 50_000_000,
      warp10Cluster: { version: '3.4.1' },
      endpoints: [
        {
          protocol: 'warp10',
          name: 'warpscript',
          url: 'https://ts.example.com/exec',
          documentationUrl: 'https://example.com/doc',
        },
        {
          protocol: 'prometheus',
          name: 'prometheus remote write',
          url: 'https://ts.example.com/new',
          documentationUrl: 'https://example.com/new',
        },
      ],
    };

    /** @param {Map<Function, (command: any) => unknown>} overrides */
    function mockApi(overrides = new Map()) {
      const responses = new Map([
        [
          GetAddonCommand,
          () => ({
            id: 'addon_1',
            realId: 'ts_1',
            name: 'my-ts',
            zone: 'par',
            createdAt: '2025-04-16T12:25:00Z',
            provider: { name: 'Materia TS', logoUrl: '' },
          }),
        ],
        [GetZoneCommand, () => ({ name: 'par', city: 'Paris', country: 'France', countryCode: 'FR', tags: [] })],
        [ListTagCommand, () => ['foo:bar']],
        [GetMateriaTsInfoCommand, () => materiaTs],
        [
          GetMateriaTsUsageCommand,
          () => ({ activeSeries: { used: 6565, limit: 10_000 }, pointsPerDay: { limit: 50_000_000 } }),
        ],
        [GetMateriaTsQuotaBoundsCommand, () => bounds],
        ...overrides,
      ]);
      client.send = async (command) => responses.get(command.constructor)(command);
    }

    afterEach(() => {
      client.send = send;
    });

    async function renderDashboard() {
      const container = await fixture(html`
        <cc-smart-container .context=${context}>
          <cc-materia-ts-dashboard></cc-materia-ts-dashboard>
        </cc-smart-container>
      `);
      const dashboard = container.querySelector('cc-materia-ts-dashboard');
      await waitUntil(() => dashboard.infoState.type !== 'loading' && dashboard.headerState.type !== 'loading');
      return dashboard;
    }

    it('loads the header and the information', async () => {
      mockApi();
      const dashboard = await renderDashboard();
      expect(dashboard.headerState).to.include({ type: 'loaded', id: 'ts_1', name: 'my-ts', productStatus: 'Beta' });
      expect(dashboard.infoState.version).to.equal('3.4.1');
      expect(dashboard.infoState.grafanaUrl).to.equal(null);
      expect(dashboard.infoState.activeSeries.used).to.equal(6565);
      expect(dashboard.infoState.pointsPerDay.used).to.equal(null);
    });

    it('displays the endpoints with the names returned by the API', async () => {
      mockApi();
      const dashboard = await renderDashboard();
      await elementUpdated(dashboard);
      const clipboards = Array.from(dashboard.shadowRoot.querySelectorAll('cc-info-row cc-clipboard'));
      expect(clipboards.map((clipboard) => clipboard.value)).to.deep.equal([
        'https://ts.example.com/exec',
        'https://ts.example.com/new',
      ]);
      expect(clipboards.map((clipboard) => clipboard.closest('cc-info-row').label)).to.deep.equal([
        'warpscript',
        'prometheus remote write',
      ]);
    });

    it('shows an error in the information and endpoints blocks only when the add-on details fail', async () => {
      mockApi(
        new Map([
          [
            GetMateriaTsInfoCommand,
            () => {
              throw new Error('Unavailable');
            },
          ],
        ]),
      );
      const dashboard = await renderDashboard();
      expect(dashboard.headerState.type).to.equal('loaded');
      expect(dashboard.infoState.type).to.equal('error');
      expect(dashboard.endpointsState.type).to.equal('error');
    });

    it('still displays the information when the usage and the bounds are unavailable', async () => {
      const fail = () => {
        throw new Error('Unavailable');
      };
      mockApi(
        new Map([
          [GetMateriaTsUsageCommand, fail],
          [GetMateriaTsQuotaBoundsCommand, fail],
        ]),
      );
      const dashboard = await renderDashboard();
      expect(dashboard.infoState.type).to.equal('loaded');
      expect(dashboard.infoState.activeSeries).to.deep.equal({ used: null, limit: 10_000, bounds: null });
      expect(dashboard.shadowRoot.querySelector('cc-info-row cc-button')).to.equal(null);
    });

    it('updates only the requested quota and displays the limit returned by the API', async () => {
      const updates = [];
      mockApi(
        new Map([
          [
            UpdateMateriaTsCommand,
            (command) => {
              updates.push(command.params);
              return { ...materiaTs, maxPointsPerDay: 2000 };
            },
          ],
        ]),
      );
      const dashboard = await renderDashboard();
      const { input } = await openQuotaDialog(dashboard, 1);
      input.value = 2000;
      await elementUpdated(input);
      input.focus();
      await sendKeys({ press: 'Enter' });
      await waitUntil(() => dashboard.infoState.type === 'loaded' && dashboard.infoState.pointsPerDay.limit === 2000);
      expect(updates).to.deep.equal([{ ownerId: 'orga_1', addonId: 'addon_1', maxPointsPerDay: 2000 }]);
      expect(dashboard.infoState.activeSeries.limit).to.equal(10_000);
    });

    it('loads the administration block and reflects a new name in the header', async () => {
      const updates = [];
      mockApi(new Map([[UpdateAddonCommand, (command) => updates.push(command.params)]]));
      const dashboard = await renderDashboard();
      await waitUntil(() => dashboard.adminState.type === 'loaded');
      expect(dashboard.adminState).to.deep.equal({ type: 'loaded', id: 'addon_1', name: 'my-ts', tags: ['foo:bar'] });

      const admin = dashboard.shadowRoot.querySelector('cc-addon-admin');
      admin.dispatchEvent(new CcAddonNameChangeEvent({ name: 'renamed' }));
      await waitUntil(() => dashboard.headerState.name === 'renamed');
      expect(updates).to.deep.equal([{ ownerId: 'orga_1', addonId: 'addon_1', name: 'renamed' }]);
      expect(dashboard.adminState.name).to.equal('renamed');
    });

    it('keeps the previous limit when the update fails', async () => {
      mockApi(
        new Map([
          [
            UpdateMateriaTsCommand,
            () => {
              throw new Error('Forbidden');
            },
          ],
        ]),
      );
      const dashboard = await renderDashboard();
      const { input } = await openQuotaDialog(dashboard, 0);
      input.value = 2000;
      await elementUpdated(input);
      input.focus();
      const notified = new Promise((resolve) => window.addEventListener('cc-notify', resolve, { once: true }));
      await sendKeys({ press: 'Enter' });
      expect((await notified).detail.intent).to.equal('danger');
      expect(dashboard.infoState.type).to.equal('loaded');
      expect(dashboard.infoState.activeSeries.limit).to.equal(10_000);
    });
  });
});
