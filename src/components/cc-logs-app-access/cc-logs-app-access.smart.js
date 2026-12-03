import { StreamApplicationAccessLogCommand } from '@clevercloud/client/cc-api-commands/log/stream-application-access-log-command.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { LogsStream } from '../../lib/logs/logs-stream.js';
import { MemoryCache } from '../../lib/memory-cache.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import {
  dateRangeSelectionToDateRange,
  sanitizeDateRangeSelection,
} from '../cc-logs-date-range-selector/date-range-selection.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-logs-app-access.js';

/**
 * @import { CcLogsAppAccess } from './cc-logs-app-access.js'
 * @import { Log, Metadata } from '../cc-logs/cc-logs.types.js'
 * @import { DateRange } from '../../lib/date/date-range.types.js'
 * @import { LogsStreamState } from '../../lib/logs/logs-stream.types.js'
 * @import { ApiConfig } from '../../lib/send-to-api.types.js'
 * @import { OnContextUpdateArgs, UpdateComponentCallback } from '../../lib/smart/smart-component.types.js'
 * @import { ApplicationAccessLog } from '@clevercloud/client/cc-api-commands/log/log.types.js'
 */

defineSmartComponent({
  selector: 'cc-logs-app-access-beta',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    appId: { type: String },
    dateRangeSelection: { type: Object, optional: true },
    messageFilter: { type: Object, optional: true },
  },
  /**
   * @param {OnContextUpdateArgs<CcLogsAppAccess>} args
   */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, appId, dateRangeSelection, messageFilter } = context;

    const validDateRangeSelection = sanitizeDateRangeSelection(dateRangeSelection);
    if (validDateRangeSelection != null) {
      updateComponent('dateRangeSelection', validDateRangeSelection);
    }

    if (messageFilter != null) {
      updateComponent('messageFilter', messageFilter);
    }

    const controller = new SmartController({
      apiConfig,
      ownerId,
      appId,
      component,
      updateComponent,
    });
    signal.onabort = () => {
      controller.stop();
    };

    onEvent('cc-logs-date-range-selection-change', ({ range }) => {
      controller.setNewDateRange(range);
    });

    onEvent('cc-logs-clear', () => {
      controller.clearVisibleLogs();
    });

    onEvent('cc-logs-loading-pause', () => {
      controller.pause();
    });

    onEvent('cc-logs-loading-resume', () => {
      controller.resume();
    });

    onEvent('cc-logs-loading-overflow-accept', () => {
      controller.acceptOverflow();
    });

    onEvent('cc-logs-loading-overflow-discard', () => {
      controller.discardOverflow();
    });

    onEvent('cc-log-inspect', () => {
      controller.pause();
    });

    controller.init();
  },
});

/**
 * @extends LogsStream<ApplicationAccessLog, Log>
 */
class SmartController extends LogsStream {
  /**
   * @param {object} _
   * @param {ApiConfig} _.apiConfig
   * @param {string} _.ownerId
   * @param {string} _.appId
   * @param {CcLogsAppAccess} _.component
   * @param {UpdateComponentCallback<CcLogsAppAccess>} _.updateComponent
   */
  constructor({ apiConfig, ownerId, appId, component, updateComponent }) {
    super(component.limit);

    this._apiConfig = apiConfig;
    this._ownerId = ownerId;
    this._appId = appId;
    this._component = component;
    this._updateComponent = updateComponent;
    this._dateRange = dateRangeSelectionToDateRange(component.dateRangeSelection);
  }

  /**
   * @param {DateRange} dateRange
   * @param {number} maxRetryCount
   * @param {number} throttleElements
   * @param {number} throttlePerInMilliseconds
   * @returns {Promise<import('../../lib/logs/logs-stream.types.js').LogsSse<ApplicationAccessLog>>}
   */
  async _createStream(dateRange, maxRetryCount, throttleElements, throttlePerInMilliseconds) {
    return getCcApiClientWithOAuth(this._apiConfig).stream(
      new StreamApplicationAccessLogCommand({
        ownerId: this._ownerId,
        applicationId: this._appId,
        since: dateRange.since,
        until: dateRange.until,
        throttleElements,
        throttlePerInMilliseconds,
      }),
      { retry: { maxRetryCount } },
    );
  }

  /**
   * @param {ApplicationAccessLog} rawLog Log coming from the API (already reshaped by the stream command)
   * @return {Log}
   */
  _convertLog(rawLog) {
    return convertLog(rawLog);
  }

  /**
   * @param {LogsStreamState} streamState
   */
  _updateStreamState(streamState) {
    super._updateStreamState(streamState);
    this._updateComponent('state', {
      type: 'loaded',
      streamState,
    });
  }

  stop() {
    super.stop();
    this._component.clear();
  }

  /**
   * @param {Array<Log>} logs
   */
  _appendLogs(logs) {
    super._appendLogs(logs);
    this._component.appendLogs(logs);
  }

  clearVisibleLogs() {
    this.resetVisible();
    this._component.clear();
  }

  /**
   * @param {DateRange} dateRange
   */
  setNewDateRange(dateRange) {
    this._dateRange = dateRange;
    this.init();
  }

  init() {
    this.openLogsStream(this._dateRange);
  }
}

/** Most metadata objects kept per metadata name, such as the last 1,000 distinct IP addresses. */
const METADATA_CACHE_SIZE = 1000;

/**
 * One metadata object per name and value, shared by all the logs that have it: few methods, statuses, countries or
 * cities, and the IP addresses of a client repeat over many requests. `cc-logs` only reads them.
 *
 * @type {Map<string, MemoryCache<string, Metadata>>}
 */
const METADATA_CACHES = new Map();

/**
 * @param {string} name
 * @param {string} value
 * @return {Metadata}
 */
function getMetadata(name, value) {
  let cache = METADATA_CACHES.get(name);
  if (cache == null) {
    // Frozen: shared by many logs, a change would show on all of them.
    cache = new MemoryCache((value) => Object.freeze({ name, value }), METADATA_CACHE_SIZE);
    METADATA_CACHES.set(name, cache);
  }
  return cache.get(value);
}

/**
 * Converts a log of the stream command into a log for `cc-logs`.
 *
 * @param {ApplicationAccessLog} log Log coming from the stream command. Its payload sits in `detail`,
 *   discriminated by `type`.
 * @return {Log|null} `null` for the protocols not handled yet
 */
function convertLog(log) {
  const { id, date, source, type, detail } = log;

  if (type !== 'http') {
    // todo: handle TCP and SSH access logs.
    return null;
  }

  return {
    id: id,
    // A timestamp: lighter than a `Date`.
    date: Date.parse(date),
    message: detail.request.path,
    metadata: [
      getMetadata('ip', source.ip),
      getMetadata('country', source.countryCode ?? ''),
      getMetadata('city', source.city ?? ''),
      getMetadata('method', detail.request.method),
      getMetadata('status', String(detail.response.statusCode)),
    ],
  };
}
