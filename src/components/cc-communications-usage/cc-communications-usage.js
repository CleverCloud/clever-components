import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { css, html, LitElement } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  iconRemixCloseCircleFill as iconError,
  iconRemixCheckboxCircleFill as iconOk,
  iconRemixAlertFill as iconWarning,
} from '../../assets/cc-remix.icons.js';
import { fakeString } from '../../lib/fake-strings.js';
import { accessibilityStyles } from '../../styles/accessibility.js';
import { skeletonStyles } from '../../styles/skeleton.js';
import { i18n } from '../../translations/translation.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-icon/cc-icon.js';
import '../cc-notice/cc-notice.js';
import '../cc-toggle/cc-toggle.js';
import { CcCommunicationsUsagePeriodChangeEvent } from './cc-communications-usage.events.js';

Chart.register(BarController, BarElement, Tooltip, CategoryScale, LinearScale);

/**
 * @import {
 *   CommunicationsChannelUsage,
 *   CommunicationsQuota,
 *   CommunicationsQuotaCode,
 *   CommunicationsQuotaLevel,
 *   CommunicationsUsage,
 *   CommunicationsUsagePeriod,
 *   CommunicationsUsageState,
 * } from './cc-communications-usage.types.js'
 * @import { CommunicationsChannelCode } from '../cc-communications-dashboard/cc-communications-dashboard.types.js'
 * @import { Choice } from '../cc-toggle/cc-toggle.types.js'
 * @import { CcSelectEvent } from '../common.events.js'
 * @import { PropertyValues, TemplateResult } from 'lit'
 */

const CHANNEL_CODES = /** @type {Array<CommunicationsChannelCode>} */ ([
  'email',
  'webhook',
  'chat',
  'console_notification',
  'notice',
]);

const PERIODS = /** @type {Array<CommunicationsUsagePeriod>} */ (['day', 'week', 'month']);

/** The ratio of a quota from which it gets its warning look, as a percentage. */
const WARNING_THRESHOLD_PERCENT = 80;

// Chart.js draws on a canvas: it cannot read the CSS custom properties of the theme.
const CHART_COLOR_SENT = '#30ab61';
const CHART_COLOR_FAILED = '#be242d';
const CHART_COLOR_SKELETON = '#bbb';

/** @type {Array<CommunicationsQuotaCode>} */
const SKELETON_QUOTA_CODES = [
  'emailsPerHour',
  'webhooksPerHour',
  'chatsPerHour',
  'sendsPerHour',
  'updatesPerHour',
  'emailsPerDay',
  'webhooksPerDay',
  'chatsPerDay',
  'sendsPerDay',
  'campaignsPerDay',
];

/** @type {Array<CommunicationsChannelUsage>} */
const SKELETON_CHANNELS = CHANNEL_CODES.map((channel) => ({ channel, sent: 0, failed: 0 }));

/** @type {CommunicationsUsage} */
const SKELETON_USAGE = {
  period: 'day',
  from: '',
  to: '',
  channels: SKELETON_CHANNELS,
  buckets: Array.from({ length: 24 }, () => ({ from: '', channels: SKELETON_CHANNELS })),
  quotas: SKELETON_QUOTA_CODES.map((quota) => ({
    quota,
    window: quota.endsWith('Hour') ? 'hour' : 'day',
    used: 0,
    limit: 1,
  })),
};

/**
 * Returns how full a quota is.
 *
 * It is `warning` from 80 % and `error` from 100 %.
 * A limit of `0` forbids everything: it is a `warning`, or an `error` if something was used anyway.
 *
 * @param {CommunicationsQuota} quota
 * @returns {CommunicationsQuotaLevel}
 */
function getQuotaLevel({ used, limit }) {
  if (limit <= 0) {
    return used > 0 ? 'error' : 'warning';
  }
  if (used >= limit) {
    return 'error';
  }
  // Integers only, so there is no rounding issue at exactly 80 %
  return used * 100 >= limit * WARNING_THRESHOLD_PERCENT ? 'warning' : 'ok';
}

/**
 * The calendar day of a UTC day bucket, as a local date: the formatters work in the time zone of the user,
 * so formatting the UTC midnight directly would display the previous day west of Greenwich.
 *
 * @param {string} utcDay
 * @returns {number}
 */
function getLocalDateOfUtcDay(utcDay) {
  const date = new Date(utcDay);
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12).getTime();
}

/**
 * A component displaying the messages sent through a communication add-on over a period (totals and charts per channel) and its quotas.
 *
 * ## Details
 *
 * * The period is chosen with a toggle. Choosing another one dispatches `cc-communications-usage-period-change`, the component keeps its current period until the new state is set.
 * * When the usage could not be loaded, a button dispatches the same event with the current period to try again.
 * * Quotas are rolling windows (last hour, last 24 hours), they do not depend on the period.
 * * A quota gets a warning look from 80 % and an error look from 100 %. Numbers and a text are always displayed so the level never relies on colour alone.
 * * Charts are drawn on a canvas: each one comes with a collapsed data table as its text equivalent.
 * * When `state` is `reloading`, the previous figures stay displayed.
 *
 * @cssdisplay block
 */
export class CcCommunicationsUsage extends LitElement {
  static get properties() {
    return {
      state: { type: Object },
    };
  }

  constructor() {
    super();

    /** @type {CommunicationsUsageState} Sets the state of the component. */
    this.state = { type: 'loading', period: 'day' };

    /** @type {Map<CommunicationsChannelCode, Chart>} */
    this._charts = new Map();

    /** @type {Map<CommunicationsChannelCode, Array<string>>} The tooltip titles of each chart. */
    this._tooltipTitles = new Map();
  }

  /** @param {CommunicationsUsagePeriod} period */
  _getPeriodLabel(period) {
    switch (period) {
      case 'week':
        return i18n('cc-communications-usage.period.week');
      case 'month':
        return i18n('cc-communications-usage.period.month');
      default:
        return i18n('cc-communications-usage.period.day');
    }
  }

  /** @param {CommunicationsChannelCode} code */
  _getChannelLabel(code) {
    switch (code) {
      case 'email':
        return i18n('cc-communications-usage.channel.email');
      case 'webhook':
        return i18n('cc-communications-usage.channel.webhook');
      case 'chat':
        return i18n('cc-communications-usage.channel.chat');
      case 'console_notification':
        return i18n('cc-communications-usage.channel.console-notification');
      case 'notice':
        return i18n('cc-communications-usage.channel.notice');
      default:
        return code;
    }
  }

  /** @param {CommunicationsQuotaCode} code */
  _getQuotaLabel(code) {
    switch (code) {
      case 'emailsPerHour':
        return i18n('cc-communications-usage.quota.emails-per-hour');
      case 'emailsPerDay':
        return i18n('cc-communications-usage.quota.emails-per-day');
      case 'webhooksPerHour':
        return i18n('cc-communications-usage.quota.webhooks-per-hour');
      case 'webhooksPerDay':
        return i18n('cc-communications-usage.quota.webhooks-per-day');
      case 'chatsPerHour':
        return i18n('cc-communications-usage.quota.chats-per-hour');
      case 'chatsPerDay':
        return i18n('cc-communications-usage.quota.chats-per-day');
      case 'sendsPerHour':
        return i18n('cc-communications-usage.quota.sends-per-hour');
      case 'sendsPerDay':
        return i18n('cc-communications-usage.quota.sends-per-day');
      case 'updatesPerHour':
        return i18n('cc-communications-usage.quota.updates-per-hour');
      case 'campaignsPerDay':
        return i18n('cc-communications-usage.quota.campaigns-per-day');
      default:
        return code;
    }
  }

  /**
   * The short label of a bucket (axis of the chart).
   *
   * @param {string} from
   * @param {CommunicationsUsagePeriod} period
   */
  _getBucketLabel(from, period) {
    return period === 'day'
      ? i18n('cc-communications-usage.bucket.hour', { date: from })
      : i18n('cc-communications-usage.bucket.day', { date: getLocalDateOfUtcDay(from) });
  }

  /**
   * The full label of a bucket (tooltip and data table).
   *
   * @param {string} from
   * @param {CommunicationsUsagePeriod} period
   */
  _getBucketFullLabel(from, period) {
    return period === 'day'
      ? i18n('cc-communications-usage.bucket.hour.full', { date: from })
      : i18n('cc-communications-usage.bucket.day.full', { date: getLocalDateOfUtcDay(from) });
  }

  /**
   * @param {CommunicationsChannelCode} channelCode
   * @param {CommunicationsUsage} usage
   * @returns {Array<{ from: string, sent: number, failed: number }>}
   */
  _getChannelBuckets(channelCode, usage) {
    return usage.buckets.map((bucket) => {
      const channel = bucket.channels.find(({ channel }) => channel === channelCode);
      return { from: bucket.from, sent: channel?.sent ?? 0, failed: channel?.failed ?? 0 };
    });
  }

  _syncCharts() {
    if (this.state.type === 'error') {
      this._destroyCharts();
      return;
    }

    const skeleton = this.state.type === 'loading';
    const usage = this.state.type === 'loading' ? SKELETON_USAGE : this.state.usage;

    for (const code of CHANNEL_CODES) {
      /** @type {HTMLCanvasElement|null} */
      const canvas = this.renderRoot.querySelector(`canvas[data-channel="${code}"]`);
      let chart = this._charts.get(code);

      // The canvas was replaced by a new one (the error state removed it for instance)
      if (chart != null && chart.canvas !== canvas) {
        chart.destroy();
        this._charts.delete(code);
        chart = undefined;
      }
      if (canvas == null) {
        continue;
      }

      const buckets = this._getChannelBuckets(code, usage);
      const labels = buckets.map(({ from }) => (skeleton ? '??' : this._getBucketLabel(from, usage.period)));
      const fullLabels = buckets.map(({ from }) => (skeleton ? '' : this._getBucketFullLabel(from, usage.period)));
      const sent = buckets.map((bucket) => (skeleton ? 1 : bucket.sent));
      const failed = buckets.map((bucket) => (skeleton ? 0 : bucket.failed));

      if (chart == null) {
        chart = this._createChart(canvas, code);
        this._charts.set(code, chart);
      }

      this._tooltipTitles.set(code, fullLabels);
      chart.data = {
        labels,
        datasets: [
          { label: 'sent', backgroundColor: skeleton ? CHART_COLOR_SKELETON : CHART_COLOR_SENT, data: sent },
          { label: 'failed', backgroundColor: CHART_COLOR_FAILED, data: failed },
        ],
      };
      chart.options.plugins.tooltip.enabled = !skeleton;
      chart.update();
    }
  }

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {CommunicationsChannelCode} code
   */
  _createChart(canvas, code) {
    return new Chart(canvas, {
      type: 'bar',
      data: { labels: [], datasets: [] },
      options: {
        // The container has a fixed height and Chart.js observes its size
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#000',
            callbacks: {
              title: ([context]) => this._tooltipTitles.get(code)?.[context.dataIndex] ?? '',
              label: (context) =>
                context.datasetIndex === 0
                  ? i18n('cc-communications-usage.chart.tooltip.sent', { count: context.parsed.y })
                  : i18n('cc-communications-usage.chart.tooltip.failed', { count: context.parsed.y }),
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { drawOnChartArea: false, drawTicks: false },
            ticks: { autoSkip: true, maxRotation: 0, maxTicksLimit: 6, font: { size: 11 } },
          },
          y: { stacked: true, display: false, beginAtZero: true },
        },
      },
    });
  }

  _destroyCharts() {
    this._charts.forEach((chart) => chart.destroy());
    this._charts.clear();
  }

  /**
   * @param {number} used
   * @param {number} limit
   */
  _getQuotaStatusText(used, limit) {
    if (limit <= 0) {
      return i18n('cc-communications-usage.quota.status.zero');
    }
    const ratio = used / limit;
    if (used > limit) {
      return i18n('cc-communications-usage.quota.status.exceeded', { ratio });
    }
    if (used === limit) {
      return i18n('cc-communications-usage.quota.status.reached', { ratio });
    }
    if (used * 100 >= limit * WARNING_THRESHOLD_PERCENT) {
      return i18n('cc-communications-usage.quota.status.warning', { ratio });
    }
    return i18n('cc-communications-usage.quota.status.ok', { ratio });
  }

  /** @param {CcSelectEvent<CommunicationsUsagePeriod>} event */
  _onPeriodSelect({ detail: period }) {
    if (period !== this.state.period) {
      this.dispatchEvent(new CcCommunicationsUsagePeriodChangeEvent(period));
    }
  }

  _onRetry() {
    this.dispatchEvent(new CcCommunicationsUsagePeriodChangeEvent(this.state.period));
  }

  connectedCallback() {
    super.connectedCallback();
    // The charts were destroyed when the component was disconnected
    if (this.hasUpdated) {
      this._syncCharts();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._destroyCharts();
  }

  /** @param {PropertyValues<CcCommunicationsUsage>} changedProperties */
  updated(changedProperties) {
    super.updated(changedProperties);
    this._syncCharts();
  }

  render() {
    const skeleton = this.state.type === 'loading';
    const reloading = this.state.type === 'reloading';

    /** @type {Array<Choice>} */
    const periodChoices = PERIODS.map((period) => ({ label: this._getPeriodLabel(period), value: period }));

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-communications-usage.heading')}</div>
        <cc-toggle
          slot="header-right"
          legend=${i18n('cc-communications-usage.period.legend')}
          inline
          .choices=${periodChoices}
          .value=${this.state.period}
          ?disabled=${skeleton}
          @cc-select=${this._onPeriodSelect}
        ></cc-toggle>
        <div slot="content" class="content" aria-busy=${reloading ? 'true' : 'false'}>
          <p class="updating" role="status">${reloading ? i18n('cc-communications-usage.updating') : ''}</p>
          ${this.state.type === 'error'
            ? html`
                <cc-notice intent="warning" message=${i18n('cc-communications-usage.error')}></cc-notice>
                <div>
                  <cc-button outlined primary @cc-click=${this._onRetry}
                    >${i18n('cc-communications-usage.retry')}</cc-button
                  >
                </div>
              `
            : this._renderUsage(this.state.type === 'loading' ? SKELETON_USAGE : this.state.usage, skeleton, reloading)}
        </div>
      </cc-block>
    `;
  }

  /**
   * @param {CommunicationsUsage} usage
   * @param {boolean} skeleton
   * @param {boolean} reloading
   */
  _renderUsage(usage, skeleton, reloading) {
    const nothingSent = usage.channels.every(({ sent, failed }) => sent === 0 && failed === 0);

    return html`
      <div class=${classMap({ sections: true, reloading })}>
        <section>
          <h3 class="section-title">${i18n('cc-communications-usage.messages.heading')}</h3>
          ${!skeleton
            ? html`<p class="range">
                ${i18n('cc-communications-usage.range', {
                  from: usage.from,
                  to: usage.to,
                })}
              </p>`
            : ''}
          ${!skeleton && nothingSent
            ? html`<p class="empty">${i18n('cc-communications-usage.messages.empty')}</p>`
            : html`<ul class="channels">
                ${CHANNEL_CODES.map((code) => this._renderChannel(code, usage, skeleton))}
              </ul>`}
        </section>
        <section>
          <h3 class="section-title">${i18n('cc-communications-usage.quotas.heading')}</h3>
          ${this._renderQuotaGroup(
            i18n('cc-communications-usage.quotas.hour'),
            usage.quotas.filter(({ window }) => window === 'hour'),
            skeleton,
          )}
          ${this._renderQuotaGroup(
            i18n('cc-communications-usage.quotas.day'),
            usage.quotas.filter(({ window }) => window === 'day'),
            skeleton,
          )}
        </section>
      </div>
    `;
  }

  /**
   * @param {CommunicationsChannelCode} code
   * @param {CommunicationsUsage} usage
   * @param {boolean} skeleton
   */
  _renderChannel(code, usage, skeleton) {
    const totals = usage.channels.find(({ channel }) => channel === code) ?? { channel: code, sent: 0, failed: 0 };
    const label = this._getChannelLabel(code);
    const periodLabel = this._getPeriodLabel(usage.period);

    return html`
      <li class="channel">
        <h4 class="channel-name">${label}</h4>
        <dl class="totals">
          <div>
            <dt>${i18n('cc-communications-usage.channel.sent')}</dt>
            <dd class=${classMap({ skeleton })}>${i18n('cc-communications-usage.number', { value: totals.sent })}</dd>
          </div>
          <div>
            <dt>${i18n('cc-communications-usage.channel.failed')}</dt>
            <dd class=${classMap({ skeleton, 'has-failures': totals.failed > 0 })}>
              ${totals.failed > 0 && !skeleton
                ? html`<cc-icon class="failed-icon" .icon=${iconWarning}></cc-icon>`
                : ''}${i18n('cc-communications-usage.number', { value: totals.failed })}
            </dd>
          </div>
        </dl>
        <div
          class="chart"
          role=${ifDefined(skeleton ? undefined : 'img')}
          aria-label=${ifDefined(
            skeleton
              ? undefined
              : i18n('cc-communications-usage.chart.a11y-name', {
                  channel: label,
                  sent: totals.sent,
                  failed: totals.failed,
                  period: periodLabel,
                }),
          )}
        >
          <canvas data-channel=${code} aria-hidden="true"></canvas>
        </div>
        ${!skeleton ? this._renderChannelTable(code, usage, label, periodLabel) : ''}
      </li>
    `;
  }

  /**
   * The text equivalent of a chart.
   *
   * @param {CommunicationsChannelCode} code
   * @param {CommunicationsUsage} usage
   * @param {string} label
   * @param {string} periodLabel
   */
  _renderChannelTable(code, usage, label, periodLabel) {
    const caption = i18n('cc-communications-usage.chart.caption', { channel: label, period: periodLabel });

    return html`
      <details class="data">
        <summary>${i18n('cc-communications-usage.chart.data')}</summary>
        <div class="table-wrapper" role="region" aria-label=${caption} tabindex="0">
          <table>
            <caption class="visually-hidden">
              ${caption}
            </caption>
            <thead>
              <tr>
                <th scope="col">${i18n('cc-communications-usage.chart.column.date')}</th>
                <th scope="col" class="number">${i18n('cc-communications-usage.channel.sent')}</th>
                <th scope="col" class="number">${i18n('cc-communications-usage.channel.failed')}</th>
              </tr>
            </thead>
            <tbody>
              ${this._getChannelBuckets(code, usage).map(
                (bucket) => html`
                  <tr>
                    <th scope="row">${this._getBucketFullLabel(bucket.from, usage.period)}</th>
                    <td class="number">${i18n('cc-communications-usage.number', { value: bucket.sent })}</td>
                    <td class="number">${i18n('cc-communications-usage.number', { value: bucket.failed })}</td>
                  </tr>
                `,
              )}
            </tbody>
          </table>
        </div>
      </details>
    `;
  }

  /**
   * @param {string} title
   * @param {Array<CommunicationsQuota>} quotas
   * @param {boolean} skeleton
   */
  _renderQuotaGroup(title, quotas, skeleton) {
    if (quotas.length === 0) {
      return '';
    }

    return html`
      <h4 class="group-title">${title}</h4>
      <ul class="quotas">
        ${quotas.map((quota) => this._renderQuota(quota, skeleton))}
      </ul>
    `;
  }

  /**
   * @param {CommunicationsQuota} quota
   * @param {boolean} skeleton
   */
  _renderQuota(quota, skeleton) {
    const level = skeleton ? 'ok' : getQuotaLevel(quota);
    const fill = quota.limit > 0 ? Math.min(100, (quota.used / quota.limit) * 100) : quota.used > 0 ? 100 : 0;

    return html`
      <li class="quota ${level}">
        <div class="quota-header">
          <span class=${classMap({ skeleton })}>${skeleton ? fakeString(14) : this._getQuotaLabel(quota.quota)}</span>
          <span class=${classMap({ numbers: true, skeleton })}
            >${i18n('cc-communications-usage.quota.numbers', { used: quota.used, limit: quota.limit })}</span
          >
        </div>
        <div class=${classMap({ bar: true, skeleton })} aria-hidden="true">
          <div class="bar-fill" style=${styleMap({ width: `${fill}%` })}></div>
        </div>
        ${skeleton
          ? html`<p class="quota-status skeleton">${fakeString(20)}</p>`
          : this._renderQuotaStatus(quota, level)}
      </li>
    `;
  }

  /**
   * @param {CommunicationsQuota} quota
   * @param {CommunicationsQuotaLevel} level
   * @returns {TemplateResult}
   */
  _renderQuotaStatus({ used, limit }, level) {
    const icon = level === 'error' ? iconError : level === 'warning' ? iconWarning : iconOk;

    return html`
      <p class="quota-status">
        <cc-icon class="quota-icon" .icon=${icon}></cc-icon>
        <span>${this._getQuotaStatusText(used, limit)}</span>
      </p>
    `;
  }

  static get styles() {
    return [
      accessibilityStyles,
      skeletonStyles,
      // language=CSS
      css`
        :host {
          display: block;
        }

        .content {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
        }

        .updating {
          color: var(--cc-color-text-weak, #50575f);
          font-size: 0.9em;
          font-style: italic;
          margin: 0;
          min-height: 1.2em;
        }

        .sections {
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
        }

        /* Only the graphics are dimmed: the text must stay readable */
        .reloading .chart,
        .reloading .bar {
          opacity: 0.6;
        }

        .section-title {
          font-size: 1.1em;
          margin: 0 0 var(--cc-spacing-3, 0.5em);
        }

        .group-title {
          font-size: 1em;
          margin: var(--cc-spacing-5, 1em) 0 var(--cc-spacing-3, 0.5em);
        }

        .range,
        .empty {
          margin: 0 0 var(--cc-spacing-5, 1em);
        }

        .range {
          color: var(--cc-color-text-weak, #50575f);
          font-size: 0.9em;
        }

        ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        /* region channels */

        .channels {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
          grid-template-columns: repeat(auto-fill, minmax(15em, 1fr));
        }

        .channel {
          border: 1px solid var(--cc-color-border-neutral, #d9d9d9);
          border-radius: var(--cc-border-radius-small, 0.25em);
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
          min-width: 0;
          padding: var(--cc-spacing-4, 0.75em);
        }

        .channel-name {
          font-size: 1em;
          margin: 0;
        }

        .totals {
          display: flex;
          gap: var(--cc-spacing-7, 1.5em);
          margin: 0;
        }

        .totals dt {
          color: var(--cc-color-text-weak, #50575f);
          font-size: 0.85em;
        }

        .totals dd {
          align-items: center;
          display: flex;
          font-size: 1.3em;
          font-weight: bold;
          gap: var(--cc-spacing-1, 0.25em);
          margin: 0;
        }

        .totals dd.has-failures {
          color: var(--cc-color-text-danger, #be242d);
        }

        .failed-icon {
          --cc-icon-size: 1em;
        }

        .chart {
          height: 6em;
          min-width: 0;
          position: relative;
        }

        .data summary {
          cursor: pointer;
          font-size: 0.85em;
        }

        .table-wrapper {
          max-height: 15em;
          overflow: auto;
        }

        table {
          border-collapse: collapse;
          font-size: 0.85em;
          margin-top: var(--cc-spacing-3, 0.5em);
          width: 100%;
        }

        th,
        td {
          border-bottom: 1px solid var(--cc-color-border-neutral-weak, #eee);
          padding: var(--cc-spacing-1, 0.25em);
          text-align: left;
        }

        th.number,
        td.number {
          text-align: right;
        }

        /* endregion */

        /* region quotas */

        .quotas {
          display: grid;
          gap: var(--cc-spacing-4, 0.75em) var(--cc-spacing-7, 1.5em);
          grid-template-columns: repeat(auto-fill, minmax(18em, 1fr));
        }

        .quota {
          display: grid;
          gap: var(--cc-spacing-1, 0.25em);
          min-width: 0;
        }

        .quota-header {
          display: flex;
          gap: var(--cc-spacing-3, 0.5em);
          justify-content: space-between;
        }

        .numbers {
          font-variant-numeric: tabular-nums;
          font-weight: bold;
        }

        .bar {
          background-color: var(--cc-color-bg-neutral-active, #e5e5e5);
          border-radius: var(--cc-border-radius-small, 0.25em);
          height: 0.6em;
          overflow: hidden;
        }

        .bar-fill {
          background-color: var(--cc-color-bg-success, #098846);
          height: 100%;
        }

        .warning .bar-fill {
          background-color: var(--cc-color-bg-warning, #b95000);
        }

        .error .bar-fill {
          background-color: var(--cc-color-bg-danger, #be242d);
        }

        .quota-status {
          align-items: center;
          color: var(--cc-color-text-success, #098846);
          display: flex;
          font-size: 0.85em;
          gap: var(--cc-spacing-2, 0.35em);
          margin: 0;
        }

        .warning .quota-status {
          color: var(--cc-color-text-warning, #b95000);
        }

        .error .quota-status {
          color: var(--cc-color-text-danger, #be242d);
          font-weight: bold;
        }

        .quota-icon {
          --cc-icon-size: 1.1em;
        }

        /* endregion */

        .skeleton {
          background-color: #bbb;
          color: transparent;
        }
      `,
    ];
  }
}

window.customElements.define('cc-communications-usage', CcCommunicationsUsage);
