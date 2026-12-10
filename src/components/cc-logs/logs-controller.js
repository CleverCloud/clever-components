/**
 * @import { Log, LogFilter, MetadataFilter, LogMessageFilter } from './cc-logs.types.js'
 * @import { CcLogs } from './cc-logs.js'
 */

import { parseRegex } from '../../lib/regex-parse.js';
import { isStringEmpty } from '../../lib/utils.js';

const truePredicate = () => true;
const falsePredicate = () => false;

/**
 * Controls the logic of the cc-logs component.
 */
export class LogsController {
  /**
   * @param {CcLogs} host
   */
  constructor(host) {
    /** @type {CcLogs} The host. */
    this._host = host;
    /** @type {Array<Log>} The full logs list. This is where the limit is applied. */
    this._logs = [];
    /** @type {Array<Log>} The list of logs after limiting and filtering: `_logs` itself while no filter applies. */
    this._logsFiltered = this._logs;
    /** @type {number} The maximum number of logs that will be handled in memory. When limit is reached, the FIFO pattern will be used. */
    this._limit = Infinity;
    /** @type {LogFilter|null} The filter applied. */
    this._filter = null;
    /** @type {(log: Log) => boolean} The filter function. */
    this._filterCallback = truePredicate;
    /** @type {Set<Log>} The selected logs. */
    this._selection = new Set();
    /** @type {Log|null} The last selected log or null if none. */
    this._selectionLast = null;
    /** @type {number|null} The index of the focused log. */
    this._focusedIndex = null;
    /**
     * @type {number} The number of logs trimmed off the front of the filtered list since the last
     * `consumeIndexSpaceChange()` call. Accumulated because several appends can be batched into a single render.
     */
    this._pendingFrontTrim = 0;
    /**
     * @type {boolean} Whether the filtered list was rebuilt from scratch (filter change / clear) since the last
     * `consumeIndexSpaceChange()` call. When `true`, indices no longer map to the same logs at all.
     */
    this._pendingRebuild = false;
  }

  /**
   * @param {number} limit
   */
  set limit(limit) {
    const isNumber = typeof limit === 'number' && !Number.isNaN(limit);
    const newLimit = isNumber ? limit : Infinity;

    if (newLimit !== this._limit) {
      this._limit = isNumber ? limit : Infinity;
      this._updateList();
    }
  }

  /**
   * @param {LogFilter} filter
   */
  set filter(filter) {
    // A parent may pass a new but equal filter on each of its renders (an array built in its template): rebuilding the
    // list then would clear the focus, and copy every log, on each of them.
    if (isSameFilter(filter, this._filter)) {
      return;
    }
    this._filter = filter;
    if (filter == null) {
      this._filterCallback = truePredicate;
    } else {
      const matchesMessage = this._getMessageFilterCallback(filter.message);
      const matchesMetadata = this._getMetadataFilterCallback(filter.metadata);
      // An empty filter keeps every log: `truePredicate`, so that the filtered list can be the full list itself.
      if (matchesMessage === truePredicate) {
        this._filterCallback = matchesMetadata;
      } else if (matchesMetadata === truePredicate) {
        this._filterCallback = matchesMessage;
      } else {
        this._filterCallback = (log) => matchesMessage(log) && matchesMetadata(log);
      }
    }

    this._updateList({ forceFilter: true });
  }

  /**
   * @return {Array<Log>} The limited and filtered array of logs.
   */
  getList() {
    return this._logsFiltered;
  }

  /**
   * @return {number} The length of the limited and filtered array of logs.
   */
  get listLength() {
    return this._logsFiltered.length;
  }

  /**
   * @return {number} The length of the limited array of logs, before filtering.
   */
  get logsLength() {
    return this._logs.length;
  }

  /**
   * @param {Array<Log>} newLogs The array of logs to append.
   */
  append(newLogs) {
    this._updateList({ newLogs });
  }

  clear() {
    this._logs = [];
    this._logsFiltered = this._filterCallback === truePredicate ? this._logs : [];
    this._selection.clear();
    this._pendingRebuild = true;
    this._updateList();
    this.clearFocus();
  }

  /**
   * Reports — and resets — how the filtered list's index space changed since the last call.
   *
   * The virtualizer caches each rendered log's measured height in a map keyed by index.
   * When logs are trimmed off the front (FIFO once `limit` is reached), every surviving log's index
   * decreases, but the index-keyed size cache does not follow, so cached heights end up applying to the wrong logs
   * (causing overlapping lines). The host uses this information to realign that cache.
   *
   * @return {{ rebuilt: boolean, frontTrim: number }} `rebuilt` when the whole list changed (filter / clear) and the
   * cache should be dropped; `frontTrim` the number of logs removed from the front, by which cached indices must shift.
   */
  consumeIndexSpaceChange() {
    const change = { rebuilt: this._pendingRebuild, frontTrim: this._pendingFrontTrim };
    this._pendingRebuild = false;
    this._pendingFrontTrim = 0;
    return change;
  }

  // region selection

  /**
   * @param {number} filteredIndex index of the log to select.
   */
  select(filteredIndex) {
    const log = this._getLogByFilteredIndex(filteredIndex);
    if (log != null) {
      this._selection = new Set([log]);
    } else {
      this._selection = new Set();
    }
    this._selectionLast = log;

    this._host.requestUpdate();
    this._host._onSelectionChanged();
  }

  /**
   * Toggles selection of the log at the given index:
   *
   * If log is already selected, it will be removed from selection.
   * If log is not selected, it will be added to the selection.
   *
   * @param {number} filteredIndex
   */
  toggleSelection(filteredIndex) {
    const log = this._getLogByFilteredIndex(filteredIndex);
    if (log == null) {
      return;
    }
    if (this._selection.has(log)) {
      this._selection.delete(log);
      this._selectionLast = Array.from(this._selection).pop();
    } else {
      this._selection.add(log);
      this._selectionLast = this._logsFiltered[filteredIndex];
    }
    this._host.requestUpdate();
    this._host._onSelectionChanged();
  }

  /**
   * @param {number} filteredIndex
   * @param {'replace'|'append'} mode
   */
  extendSelection(filteredIndex, mode) {
    if (this._selection.size === 0) {
      this.select(filteredIndex);
      return;
    }

    const logA = this._selectionLast ?? Array.from(this._selection).pop();
    const indexA = this._logsFiltered.indexOf(logA);
    const indexB = filteredIndex;
    const fromIndex = Math.min(indexA, indexB);
    const toIndex = Math.max(indexA, indexB);
    const range = this._logsFiltered.slice(Math.max(0, fromIndex), toIndex + 1);

    if (mode === 'replace') {
      this._selection.clear();
    }

    range.forEach((log) => this._selection.add(log));

    this._host.requestUpdate();
    this._host._onSelectionChanged();
  }

  clearSelection() {
    this._selection.clear();
    this._selectionLast = null;
    this._host.requestUpdate();
    this._host._onSelectionChanged();
  }

  selectAll() {
    if (this._logsFiltered.length > 0) {
      this._selection = new Set(this._logsFiltered);
      this._selectionLast = this._logsFiltered[this._logsFiltered.length - 1];
      this._host.requestUpdate();
      this._host._onSelectionChanged();
    }
  }

  /**
   * @return {number} The length of the selection
   */
  get selectionLength() {
    return this._selection.size;
  }

  /**
   * @param {number} filteredIndex
   * @return {boolean} Whereas the given index points on a log that is in selection.
   */
  isSelected(filteredIndex) {
    const log = this._getLogByFilteredIndex(filteredIndex);
    return this._selection.has(log);
  }

  /**
   * @return {boolean} Whereas the selection is empty.
   */
  isSelectionEmpty() {
    return this._selection.size === 0;
  }

  /**
   * @return {Array<Log>} The selected logs in the right order: in the log order and not in the selection order.
   */
  getSelectedLogs() {
    return this._logs.filter((log) => this._selection.has(log));
  }

  // endregion

  // region focus

  /**
   * By default, calling focus() will notify the host with `_onFocusedLogChange` with the new focused index.
   * When the component receives the focus, it needs to call this method but doesn't need to be notified back.
   *
   * @param {number|null} filteredIndex the index of the log to focus
   * @param {boolean} [notifyHost = true] Whether to notify the host when the focused index has changed
   */
  focus(filteredIndex, notifyHost = true) {
    if (filteredIndex != null && (filteredIndex < 0 || filteredIndex > this._logsFiltered.length - 1)) {
      return;
    }
    if (this._focusedIndex !== filteredIndex) {
      this._focusedIndex = filteredIndex;
      if (notifyHost) {
        this._host._onFocusedLogChange(filteredIndex);
      }
    }
  }

  /**
   * @param {'up'|'down'} direction
   * @param {{first: number, last: number}} [visibleRange]
   */
  moveFocus(direction, visibleRange) {
    if (this._focusedIndex != null) {
      if (direction === 'up' && this._focusedIndex > 0) {
        this.focus(this._focusedIndex - 1);
      }
      if (direction === 'down' && this._focusedIndex < this._logsFiltered.length - 1) {
        this.focus(this._focusedIndex + 1);
      }
    } else if (visibleRange != null) {
      if (direction === 'up') {
        this.focus(visibleRange.last);
      }
      if (direction === 'down') {
        this.focus(visibleRange.first);
      }
    }
  }

  /**
   * By default, calling clearFocus() will notify the host with `_onFocusedLogChange` with the new focused index.
   * When the component receives the focus, it needs to call this method but doesn't need to be notified back.
   *
   * @param {boolean} [notifyHost = true] Whether to notify the host when the focused index has changed
   */
  clearFocus(notifyHost = true) {
    this.focus(null, notifyHost);
  }

  /**
   * @param {{first: number, last: number}} range
   */
  isFocusedIndexInRange({ first, last }) {
    return this._focusedIndex != null && this._focusedIndex >= first && this._focusedIndex <= last;
  }

  // endregion

  /**
   * @param {number} filteredIndex
   * @return {Log}
   */
  _getLogByFilteredIndex(filteredIndex) {
    return this._logsFiltered[filteredIndex];
  }

  /**
   * @param {{newLogs?: Array<Log>, forceFilter?: boolean}} [options]
   */
  _updateList(options = {}) {
    const newLogs = options.newLogs ?? [];
    const forceFilter = options.forceFilter ?? false;

    let selectionHasChanged = false;
    /** @type {(log: Log) => void} */
    const removeFromSelection = (log) => {
      selectionHasChanged = this._selection.delete(log) || selectionHasChanged;
    };

    // Appended logs length may be above limit
    const logsToAdd = newLogs.length > this._limit ? newLogs.slice(newLogs.length - this._limit) : newLogs.slice();

    // If limit is reached, let's try to see what to remove and what to keep
    const newLength = this._logs.length + logsToAdd.length;
    const sliceIndex = newLength >= this._limit ? newLength - this._limit : 0;

    const logsToRemove = this._logs.splice(0, sliceIndex);

    this._logs.push(...logsToAdd);

    if (forceFilter) {
      // The filtered list is rebuilt from scratch: indices no longer map to the same logs, so the size cache must be
      // dropped entirely rather than shifted.
      this._pendingRebuild = true;
      if (this._filterCallback === truePredicate) {
        // Every log passes: the filtered list is the full list itself, one array less to keep.
        this._logsFiltered = this._logs;
      } else {
        this._logsFiltered = [];
        this._logs.forEach((log) => {
          if (this._filterCallback(log)) {
            this._logsFiltered.push(log);
          } else {
            removeFromSelection(log);
          }
        });
      }

      // Applying a new filter requires a user interaction and will (almost always) imply a focus change
      // That's why we don't want to try an "expensive" indexOf call in this critical function
      this.clearFocus();
    } else {
      // The filtered list may be the full list itself, already trimmed and appended to.
      const isShared = this._logsFiltered === this._logs;
      // We filter the logs to remove, so we can know how many to remove from the filtered list
      const logsToRemoveFiltered = isShared ? logsToRemove : logsToRemove.filter(this._filterCallback);
      // No need to filter the logs we want to keep
      if (!isShared) {
        this._logsFiltered.splice(0, logsToRemoveFiltered.length);
      }
      // Front-trimming shifts every surviving log's index down: record it so the host can realign the virtualizer's
      // index-keyed size cache (see `consumeIndexSpaceChange()`).
      this._pendingFrontTrim += logsToRemoveFiltered.length;
      // Only need to filter the new logs
      if (!isShared) {
        this._logsFiltered.push(...logsToAdd.filter(this._filterCallback));
      }

      // Handle focused log: only its index moves, the host is not notified. The focused row keeps showing its log,
      // while the other rows still show their old index until the next render: focusing the row at the new index now
      // would focus another log.
      if (this._focusedIndex != null && logsToRemoveFiltered.length > 0) {
        if (this._focusedIndex >= logsToRemoveFiltered.length) {
          this._focusedIndex -= logsToRemoveFiltered.length;
        } else {
          this.clearFocus();
        }
      }
    }

    logsToRemove.forEach(removeFromSelection);
    if (!this._selection.has(this._selectionLast)) {
      this._selectionLast = null;
    }

    this._host.requestUpdate();
    if (selectionHasChanged) {
      this._host._onSelectionChanged();
    }
  }

  /**
   *
   * @param {Array<MetadataFilter>} metadataFilter
   * @return {((log: Log) => boolean)}
   */
  _getMetadataFilterCallback(metadataFilter) {
    if (metadataFilter == null || metadataFilter.length === 0) {
      return truePredicate;
    }

    /** @type {{[key: string]: Array<string>}} */
    const filterValuesByMetadataName = {};
    if (Array.isArray(metadataFilter)) {
      for (const predicate of metadataFilter) {
        if (filterValuesByMetadataName[predicate.metadata] == null) {
          filterValuesByMetadataName[predicate.metadata] = [];
        }
        filterValuesByMetadataName[predicate.metadata].push(predicate.value);
      }
    }
    const filterValuesByMetadataNameEntries = Object.entries(filterValuesByMetadataName);

    return (log) => {
      // NOTE: [].every() is always true, whatever the callback
      return filterValuesByMetadataNameEntries.every(([metadata, values]) => {
        const logMetadata = log.metadata.find((m) => m.name === metadata);
        return values.includes(logMetadata?.value);
      });
    };
  }

  /**
   * @param {LogMessageFilter} messageFilter
   * @return {((log: Log) => boolean)}
   */
  _getMessageFilterCallback(messageFilter) {
    if (messageFilter == null || isStringEmpty(messageFilter.value)) {
      return truePredicate;
    }

    if (messageFilter.type === 'strict') {
      return (log) => log.message.includes(messageFilter.value);
    }

    if (messageFilter.type === 'regex') {
      try {
        const regex = parseRegex(messageFilter.value);
        return (log) => log.message.match(regex) != null;
      } catch {
        return falsePredicate;
      }
    }

    const tokens = messageFilter.value
      .trim()
      .toLowerCase()
      .split(' ')
      .filter((t) => t.length > 0);

    return (log) => {
      const message = log.message.toLowerCase();
      return tokens.every((token) => message.includes(token));
    };
  }
}

/**
 * @param {LogFilter|null} a
 * @param {LogFilter|null} b
 * @return {boolean} Whether both filters keep the same logs, written the same way.
 */
function isSameFilter(a, b) {
  if (a == null || b == null) {
    return (a ?? null) === (b ?? null);
  }
  const messageA = a.message;
  const messageB = b.message;
  const sameMessage =
    messageA == null || messageB == null
      ? (messageA ?? null) === (messageB ?? null)
      : messageA.value === messageB.value && messageA.type === messageB.type;
  const metadataA = a.metadata ?? [];
  const metadataB = b.metadata ?? [];
  return (
    sameMessage &&
    metadataA.length === metadataB.length &&
    metadataA.every((m, i) => m.metadata === metadataB[i].metadata && m.value === metadataB[i].value)
  );
}
