import { css, html, LitElement, render, unsafeCSS } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { join } from 'lit/directives/join.js';
import { createRef, ref } from 'lit/directives/ref.js';
import {
  iconRemixFileCopyLine as iconCopy,
  iconRemixFocus_2Line as iconInspect,
  iconRemixCheckboxBlankCircleFill as iconSelected,
} from '../../assets/cc-remix.icons.js';
import { ansiPaletteStyle } from '../../lib/ansi/ansi-palette-style.js';
import { ansiStyles, ansiToLit, stripAnsi } from '../../lib/ansi/ansi.js';
import defaultPalette from '../../lib/ansi/palettes/default.js';
import { copyToClipboard, prepareLinesOfCodeForClipboard } from '../../lib/clipboard.js';
import { hasClass } from '../../lib/dom.js';
import { notifySuccess } from '../../lib/notifications.js';
import { isStringEmpty } from '../../lib/utils.js';
import { i18n } from '../../translations/translation.js';
import '../cc-badge/cc-badge.js';
import '../cc-button/cc-button.js';
import '../cc-icon/cc-icon.js';
import '../cc-loader/cc-loader.js';
import '../cc-notice/cc-notice.js';
import '../cc-virtualizer/cc-virtualizer.js';
import { CcLogInspectEvent, CcLogsFollowChangeEvent } from './cc-logs.events.js';
import { DateDisplayer } from './date-displayer.js';
import { LogsController } from './logs-controller.js';
import { LogsInputController } from './logs-input-controller.js';
import { getMetadataRendering, getMetadataText, getRenderedMetadata } from './logs-layout.js';

// Pixels rendered by the virtualizer above and below the viewport, about 10 lines of log on each side.
const OVERSCAN_PX = 250;

// The maximum distance (in pixels) from the bottom of the logs under which a user scroll towards the bottom follows the
// logs again.
const FOLLOW_SCROLL_THRESHOLD = 8;

// This style is the default ansi palette plus the ability to be overridden with the css theme.
const DEFAULT_PALETTE_STYLE = ansiPaletteStyle(
  // @ts-ignore
  /** @type {AnsiPalette} */
  (
    Object.fromEntries(
      Object.entries(defaultPalette).map(([name, color]) => [name, `var(--cc-color-ansi-default-${name}, ${color})`]),
    )
  ),
);

/**
 * @import { Log, Metadata, MetadataFilter, MetadataRenderer, LogMessageFilterMode } from './cc-logs.types.js'
 * @import { DateDisplay } from './date-display.types.js'
 * @import { AnsiPalette } from '../../lib/ansi/ansi.types.js'
 * @import { Timezone } from '../../lib/date/date.types.js'
 * @import { CcVirtualizer } from '../cc-virtualizer/cc-virtualizer.js'
 * @import { CcVirtualizerPinChangeEvent, CcVirtualizerRangeChangeEvent } from '../cc-virtualizer/cc-virtualizer.events.js'
 * @import { PropertyValues } from 'lit'
 * @import { EventWithTarget, GenericEventWithTarget } from '../../lib/events.types.js'
 * @import { Ref } from 'lit/directives/ref.js'
 */

/**
 * A component displaying lines of log.
 *
 * A line of log is made of:
 *
 * * an id
 * * a date
 * * a message
 * * some metadata
 *
 * ## Details
 *
 * The component gives the ability to:
 *
 * * Display a huge amount of logs by using a scroll virtualizer (`cc-virtualizer`).
 * * Limit the amount of logs to be displayed.
 * * Filter the logs by metadata.
 * * Wrap the long lines.
 * * Customize the format of the date (by default, it is displayed using <a href="https://www.w3.org/TR/NOTE-datetime">ISO-8601</a> as UTC).
 * * Hide the date.
 * * Customize the way the metadata are displayed.
 * * Follow the logs (force scroll to bottom) while some new logs are added.
 * * Select lines of logs in order to copy them into clipboard.
 * * Navigate using keyboard.
 * * Colorize the log message using ANSI format specification.
 * * Customize the ANSI color palette.
 *
 * ## Follow
 *
 * The follow property gives the ability to force the scroll to bottom while logs are added to the component.
 * This property still allows users to scroll up to stop following logs.
 * The follow behavior is automatically reactivated everytime users scroll to the bottom.
 * The `cc-logs-follow-change` event is fired whenever the follow property changes because of a user interaction.
 *
 * ## Selection
 *
 * A gutter on the left allows users to select logs.
 * Selecting logs allows user to copy (using a button or the `Ctrl+C` keystroke).
 * There are two ways to select logs:
 *
 * The first one is by clicking on the select button in the gutter next to a line of log.
 * Users can then use `Ctrl` and `Shift` modifier keys to select multiple lines.
 *
 * Another way is by dragging with the mouse.
 * The drag movement is initiated when the user presses the mouse button inside the gutter.
 * It ends when the user releases the button.
 *
 * ## Keyboard navigation
 *
 * Users can navigate with keyboard through the list of logs:
 *
 * * `ArrowUp` and `ArrowDow` to move the focus from a select button to another.
 * * `Space` or `Enter` to activate the focused select button.
 * * `Escape` to clear the selection.
 * * `Ctrl+C` to copy the selection to clipboard.
 *
 * Note that the default behavior of the `ArrowUp` and `ArrowDown` keys has been overridden (by default these keys scrolls).
 * But users still have the `PageUp` and `PageDown` keys to scroll.
 *
 * ## ANSI support
 *
 * The component supports ANSI format for log messages. It supports:
 *
 * * Effects
 *   * `ESC[0m`: reset
 *   * `ESC[1m`: bold
 *   * `ESC[2m`: dim
 *   * `ESC[3m`: italic
 *   * `ESC[4m`: underline
 *   * `ESC[7m`: inverse
 *   * `ESC[8m`: hidden
 *   * `ESC[9m`: strikethrough
 * * 16 foreground and background Colors
 *   * `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`
 *   * `bright-black`, `bright-red`, `bright-green`, `bright-yellow`, `bright-blue`, `bright-magenta`, `bright-cyan`, `bright-white`
 *
 * ## Limiting
 *
 * Setting a limit is encouraged in order to cap the memory usage.
 * The limit is applied directly on the appended logs.
 * So if you have a limit of 50000, when appending the 50001st log, the first log will be discarded.
 * Note that the limit is applied before the filter.
 *
 * ## Public API
 *
 * ### Scrolling to bottom
 *
 * The component provides a method to scroll down to the bottom:
 * ```javascript
 * document.querySelector('cc-logs').scrollToBottom();
 * ```
 *
 * ### Appending logs
 *
 * The component provides a method to append logs:
 *
 * ```javascript
 * const logs = [log1, log2, log3];
 * document.querySelector('cc-logs').appendLogs(logs);
 * ```
 *
 * ## Accessibility
 *
 * This component is **not compatible with screen readers** because it relies on a virtualizer.
 * This virtualizer allows the component to display a huge amount of logs without slowing or even crashing the browser.
 *
 * Only the visible lines of logs and a few more are actually present within the DOM.
 * The rest of the logs lives in memory and is added dynamically with JavaScript.
 *
 * The component is still usable with screen readers but when it comes to scrolling back to older logs, the experience won't be very good.
 * This is why **developers implementing this component must make sure that logs can be downloaded from the same page**.
 * This is a decent solution to mitigate the issue as it allows users to view their logs with tools they are used to (their IDE for instance).
 *
 * On the contrary, the component is fully compatible with keyboard only navigation. For more information see the `Keyboard navigation` section.
 *
 * @cssdisplay block
 *
 * @cssprop {Color} --cc-color-ansi-foreground - The foreground color
 * @cssprop {Color} --cc-color-ansi-background - The background color
 * @cssprop {Color} --cc-color-ansi-background-hover - The background color when mouse is hover a log
 * @cssprop {Color} --cc-color-ansi-background-selected - The background color when log is selected
 * @cssprop {Color} --cc-color-ansi-black - The black color
 * @cssprop {Color} --cc-color-ansi-red - The red color
 * @cssprop {Color} --cc-color-ansi-green - The green color
 * @cssprop {Color} --cc-color-ansi-yellow - The yellow color
 * @cssprop {Color} --cc-color-ansi-blue - The blue color
 * @cssprop {Color} --cc-color-ansi-magenta - The magenta color
 * @cssprop {Color} --cc-color-ansi-cyan - The cyan color
 * @cssprop {Color} --cc-color-ansi-white - The white color
 * @cssprop {Color} --cc-color-ansi-bright-black - The bright black color
 * @cssprop {Color} --cc-color-ansi-bright-red - The bright red color
 * @cssprop {Color} --cc-color-ansi-bright-green - The bright green color
 * @cssprop {Color} --cc-color-ansi-bright-yellow - The bright yellow color
 * @cssprop {Color} --cc-color-ansi-bright-blue - The bright blue color
 * @cssprop {Color} --cc-color-ansi-bright-magenta - The bright magenta color
 * @cssprop {Color} --cc-color-ansi-bright-cyan - The bright cyan color
 * @cssprop {Color} --cc-color-ansi-bright-white - The bright white color
 */
export class CcLogs extends LitElement {
  static get properties() {
    return {
      dateDisplay: { type: String, attribute: 'date-display' },
      follow: { type: Boolean },
      limit: { type: Number },
      logs: { type: Array },
      messageFilter: { type: String, attribute: 'message-filter' },
      messageFilterMode: { type: String, attribute: 'message-filter-mode' },
      metadataFilter: { type: Array, attribute: 'metadata-filter' },
      metadataRenderers: { type: Object, attribute: 'metadata-renderers' },
      stripAnsi: { type: Boolean, attribute: 'strip-ansi' },
      timezone: { type: String },
      wrapLines: { type: Boolean, attribute: 'wrap-lines' },
    };
  }

  constructor() {
    super();

    /** @type {boolean} Whereas the component should scroll to the bottom everytime a new log line is added. */
    this.follow = false;
    /** @type {number|null} The maximum number of logs the component can handle in memory. `null` for no limit. */
    this.limit = null;
    /** @type {Array<Log>} The initial logs. */
    this.logs = [];
    /** @type {string|null} The filter to apply onto the logs' message. */
    this.messageFilter = null;
    /** @type {LogMessageFilterMode} The mode used to filter by message. */
    this.messageFilterMode = 'loose';
    /** @type {Array<MetadataFilter>} The filter to apply onto the logs' metadata. */
    this.metadataFilter = [];
    /** @type {{[key: string]: MetadataRenderer}|null} The custom renderers to use for displaying metadata. */
    this.metadataRenderers = null;
    /** @type {boolean} Whereas to strip ANSI from log messages. */
    this.stripAnsi = false;
    /** @type {DateDisplay} The date display. */
    this.dateDisplay = 'datetime-iso';
    /** @type {Timezone} The timezone to use when displaying date. */
    this.timezone = 'UTC';
    /** @type {boolean} Whereas to wrap long lines. */
    this.wrapLines = false;

    /** @type {number|null} The currently dragged log index. */
    this._draggedLogIndex = null;
    /** @type {boolean} Whereas the focused index is in the DOM. */
    this._focusedIndexIsInDom = false;
    /** @type {LogsInputController} */
    this._inputCtrl = new LogsInputController(this);
    /** @type {LogsController} */
    this._logsCtrl = new LogsController(this);
    /** @type {Ref<CcVirtualizer<Log>>} The list, which is also the scroll container. */
    this._logsRef = createRef();
    /** @type {DateDisplayer} */
    this._dateDisplayer = new DateDisplayer(this.dateDisplay, this.timezone);
    /** @type {Log|null} A log we must scroll into view (and center) on the next update, set by the inspect action. */
    this._logToScrollIntoView = null;
    /** @type {boolean} The rendered rows show a state that changed (selection, indexes): render them again. */
    this._rowsStale = false;
    /** @type {boolean} Whether `_syncItems()` is giving the list its items. */
    this._syncingItems = false;

    // workaround for https://github.com/lit/lit/issues/3619
    this._renderRow = this._renderRow.bind(this);
    this._onMouseDownGutter = this._onMouseDownGutter.bind(this);
    this._onFocusLog = this._onFocusLog.bind(this);
  }

  // region Public methods

  /**
   * Appends some logs.
   *
   * @param {Array<Log>} logs The logs to append
   */
  appendLogs(logs) {
    this._logsCtrl.append(logs);
  }

  /**
   * Clears the logs
   */
  clear() {
    this._logsCtrl.clear();
  }

  /**
   * Forces scroll to the bottom
   */
  scrollToBottom() {
    this._setFollow(true);
    this._logsRef.value?.pinTo('end');
  }

  // endregion

  /**
   * @param {boolean} follow
   */
  _setFollow(follow) {
    const oldFollow = this.follow;
    this.follow = follow;
    if (oldFollow !== this.follow) {
      this.dispatchEvent(new CcLogsFollowChangeEvent(this.follow));
    }
  }

  /**
   * Scrolls the least to show a log: not at all when it is already in view.
   *
   * @param {number} logIndex
   */
  _scrollIndexIntoView(logIndex) {
    // The list's own range: it follows the logs removed from the front at once, its events only on the next render.
    const { first, last } = this._logsRef.value.visibleRange;
    if (logIndex <= first) {
      this._logsRef.value.scrollToIndex(logIndex, { block: 'start' });
    } else if (logIndex >= last) {
      this._logsRef.value.scrollToIndex(logIndex, { block: 'end' });
    }
  }

  /**
   * Focuses the select button of the log at the given index.
   *
   * The element may not be in the DOM yet: after asking the virtualizer to scroll to it, we may need to wait for the
   * next render(s) before being able to focus it.
   *
   * @param {number} logIndex
   * @param {number} [remainingAttempts]
   */
  _focusLogButton(logIndex, remainingAttempts = 10) {
    /** @type {HTMLButtonElement|null} */
    const button = this._logsRef.value.querySelector(`.log[data-index="${logIndex}"] .select_button`);
    if (button != null) {
      // The list scrolls the log into view itself (see `_scrollIndexIntoView()`). Out of view, a row rendered in the
      // overscan would also be scrolled by the browser, to the center of the view: the log would jump there, then to
      // the edge where the list puts it.
      button.focus({ preventScroll: true });
    } else if (remainingAttempts > 0) {
      requestAnimationFrame(() => this._focusLogButton(logIndex, remainingAttempts - 1));
    }
  }

  /**
   * Calculates the new drag index according to the given direction and given offset.
   *
   * @param {'up'|'down'} direction The drag direction.
   * @param {number} offset The amount of log to drag.
   * @return {number}
   */
  _getNewDraggedLogIndex(direction, offset) {
    if (direction === 'up') {
      return Math.max(0, this._draggedLogIndex - offset);
    }
    if (direction === 'down') {
      return Math.min(this._draggedLogIndex + offset, this._logsCtrl.listLength - 1);
    }
    throw new Error(`Illegal argument. direction ${direction} is not valid`);
  }

  /**
   * Gives the list what changed in the logs controller's filtered array since the last update, and keeps `follow` in
   * step with the list's pin.
   *
   * An emptied list pins itself to its end. Its pin-change must not turn `follow` on when a filter hides every log: the
   * user did not ask to follow, and would lose their reading position once the filter keeps logs again.
   *
   * @param {CcVirtualizer<Log>} list
   */
  _syncItems(list) {
    this._syncingItems = true;
    try {
      this._applyItemsChange(list);
      if (list.pinned && !this.follow) {
        if (this._logsCtrl.logsLength > 0) {
          // A filter that keeps no log.
          list.releasePin();
        } else {
          // A real clear: there is nothing left to scroll, the next logs are followed.
          this._setFollow(true);
        }
      }
    } finally {
      this._syncingItems = false;
    }
  }

  /**
   * Gives the list what changed in the logs controller's filtered array since the last update.
   *
   * @param {CcVirtualizer<Log>} list
   */
  _applyItemsChange(list) {
    const logs = this._logsCtrl.getList();
    const { rebuilt, frontTrim } = this._logsCtrl.consumeIndexSpaceChange();
    if (rebuilt) {
      // A copy: the controller keeps mutating its array, the list must not see it change under it.
      // Rows kept across a rebuild keep their element but may show another index: render them again. A list that
      // was empty has no such row.
      this._rowsStale = this._rowsStale || list.length > 0;
      list.items = logs.slice();
      return;
    }
    if (frontTrim > 0) {
      list.removeFirst(frontTrim);
      // The rows left show their index (`data-index`, the select button label): render them again. The list does it
      // in the next frame, but the mouse and focus handlers read `data-index` before that, so it moves now.
      for (const row of /** @type {HTMLCollectionOf<HTMLElement>} */ (list.children)) {
        row.dataset.index = String(Number(row.dataset.index) - frontTrim);
      }
      if (this._draggedLogIndex != null) {
        this._draggedLogIndex = Math.max(this._draggedLogIndex - frontTrim, 0);
      }
      this._inputCtrl.shiftDragIndex(frontTrim);
      this._rowsStale = true;
    }
    const added = logs.length - list.length;
    if (added > 0) {
      list.pushAll(logs.slice(logs.length - added));
    }
  }

  /**
   * The virtualizer pinned the view to the end of the logs, or released it (user scroll up, selection).
   *
   * @param {CcVirtualizerPinChangeEvent} e
   */
  _onPinChange(e) {
    // An internal event: it must not leak out of the component.
    e.stopPropagation();
    // `_syncItems()` decides itself what an item change means for `follow`.
    if (this._syncingItems) {
      return;
    }
    this._setFollow(e.detail);
  }

  /**
   * Keeps track of whether the focused log is still in the DOM.
   *
   * @param {CcVirtualizerRangeChangeEvent} e
   */
  _onRangeChange(e) {
    // An internal event: it must not leak out of the component.
    e.stopPropagation();
    const list = this._logsRef.value;
    const firstRow = /** @type {HTMLElement|null} */ (list.firstElementChild);
    const lastRow = /** @type {HTMLElement|null} */ (list.lastElementChild);
    const renderedRange =
      firstRow == null || lastRow == null
        ? { first: -1, last: -1 }
        : { first: Number(firstRow.dataset.index), last: Number(lastRow.dataset.index) };
    this._focusedIndexIsInDom = this._logsCtrl.isFocusedIndexInRange(renderedRange);
    if (!this._focusedIndexIsInDom && this.shadowRoot?.activeElement != null) {
      list.focus();
    }
  }

  // region Focus logic

  /**
   * This event handler is called whenever the logs' container receives the focus.
   *
   * If it was not because we lost the focus after the focused log was removed from DOM (this can happen when user scrolls far from the focused log),
   * then we clear the focus.
   */
  _onFocusLogsContainer() {
    if (this._focusedIndexIsInDom) {
      this._logsCtrl.clearFocus(false);
    }
  }

  /**
   * This event handler is called whenever a log select button receives the focus.
   *
   * In cases handled programmatically (when moving focus with arrow keys), the focus is already set.
   * But, this is needed when users click on the select button.
   *
   * @param {EventWithTarget<HTMLButtonElement>} e
   */
  _onFocusLog(e) {
    const button = e.target;
    const logIndex = Number(/** @type {HTMLElement} */ (button.closest(`.log`)).dataset.index);
    this._logsCtrl.focus(logIndex, false);
    // Following would scroll the focused log out of the rendered rows, and the list would reuse its row for another
    // log. A click focuses the button on mouse down: the logs appended before the click (and the selection it makes,
    // which stops following too) must not take it away. Only a lasting pin: a log focused with the keyboard is being
    // scrolled into view by a temporary one (see `_scrollIndexIntoView()`).
    const list = this._logsRef.value;
    if (list.pinned) {
      list.releasePin();
    }
  }

  /**
   * This function is wired through `this._logsCtrl`.
   *
   * It is called when the focused log needs to be changed
   *
   * @param {number|null} logIndex the log index to focus or `null` if the focus is to be reset to the logs' container.
   */
  _onFocusedLogChange(logIndex) {
    if (logIndex == null) {
      this._logsRef.value.focus();
    } else {
      this._scrollIndexIntoView(logIndex);
      this._focusLogButton(logIndex);
    }
  }

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * It is called when up or down arrow key is pressed.
   * It asks the logs controller to move the focus on the given direction.
   *
   * @param {'up'|'down'} direction
   */
  _onArrow(direction) {
    this._logsCtrl.moveFocus(direction, this._logsRef.value.visibleRange);
  }

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * It is called when `Home` key is pressed
   * It asks the logs controller to move the focus on the first log.
   * If `withCtrlShift` is enabled, it asks the logs controller to expand the selection to the first log.
   *
   * @param {boolean} withCtrlShift
   */
  _onHome(withCtrlShift) {
    if (withCtrlShift) {
      this._logsCtrl.extendSelection(0, 'replace');
    } else {
      this._logsCtrl.focus(0);
    }
  }

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * It is called when `End` key is pressed
   * It asks the logs controller to move the focus on the last log.
   * If `withCtrlShift` is enabled, it asks the logs controller to expand the selection to the last log.
   *
   * @param {boolean} withCtrlShift
   */
  _onEnd(withCtrlShift) {
    if (withCtrlShift) {
      this._logsCtrl.extendSelection(this._logsCtrl.listLength - 1, 'replace');
    } else {
      this._logsCtrl.focus(this._logsCtrl.listLength - 1);
    }
  }

  // endregion

  // region Drag logic

  /**
   * This function is called whenever users press mouse button on the gutter.
   *
   * It initiates the drag movement.
   *
   * @param {MouseEvent} e
   */
  _onMouseDownGutter(e) {
    // If the mouse down event doesn't come from the button, a text selection can happen.
    // We don't want this!
    const isInButton = e
      .composedPath()
      .some((element) => element instanceof HTMLElement && hasClass(element, 'select_button'));
    if (!isInButton) {
      e.preventDefault();
    }

    this._inputCtrl.onMouseDownGutter();
    this._draggedLogIndex = null;
  }

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * This function is called with a logIndex OR with a direction and offset.
   *
   * If a logIndex is provided, we extend the selection to this index.
   *
   * If a direction and offset is provided, we calculate the right new index and extend the selection to it.
   * We also make sure that this index is visible in the viewport by scrolling the right amount in the right direction.
   *
   * @param {Object} movement The drag movement.
   * @param {number} [movement.logIndex] The index to drag to. If present, `direction` and `offset` are useless.
   * @param {'up'|'down'} [movement.direction] The direction of the drag movement.
   * @param {number} [movement.offset] The number of logs to drag.
   * @param {boolean} isFirstDrag Whereas this is the drag movement initiator.
   */
  _onDrag({ logIndex, direction, offset }, isFirstDrag) {
    // On first drag, we should clear the text selection because we're about to trigger a log selection
    if (isFirstDrag) {
      document.getSelection().empty();
    }
    const newIndex = logIndex != null ? logIndex : this._getNewDraggedLogIndex(direction, offset ?? 1);
    if (newIndex === this._draggedLogIndex) {
      return;
    }
    if (isFirstDrag) {
      this._logsCtrl.select(newIndex);
    } else {
      this._logsCtrl.extendSelection(newIndex, 'replace');
    }
    if (direction === 'up' || direction === 'down') {
      this._logsRef.value.scrollToIndex(newIndex, { block: direction === 'up' ? 'start' : 'end' });
    }
    this._draggedLogIndex = newIndex;
  }

  // endregion

  // region Select logic

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * Handles the logic selection with support of Ctrl and Shift modifiers key
   * @param {number} logIndex
   * @param {Object} modifiers
   * @param {boolean} modifiers.ctrl
   * @param {boolean} modifiers.shift
   */
  _onClickLog(logIndex, { ctrl, shift }) {
    if (ctrl && !shift) {
      this._logsCtrl.toggleSelection(logIndex);
    } else if (shift) {
      this._logsCtrl.extendSelection(logIndex, ctrl ? 'append' : 'replace');
    } else {
      if (!this._logsCtrl.isSelected(logIndex) || this._logsCtrl.selectionLength > 1) {
        this._logsCtrl.select(logIndex);
      } else {
        this._logsCtrl.clearSelection();
      }
    }

    // Clear regular text selection if logs selection is active
    if (!this._logsCtrl.isSelectionEmpty()) {
      document.getSelection().empty();
    }
  }

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * It clears the selection when users type the Escape key.
   */
  _onEscape() {
    this._logsCtrl.clearSelection();
  }

  /**
   * This function is wired through `this._inputCtrl`.
   *
   * It clears the selection when users click on the logs container but not in the gutter area.
   * It also handles triple click: selects the whole log line (including timestamp and metadata)
   *
   * @param {GenericEventWithTarget<MouseEvent>} e
   */
  _onClick(e) {
    if (e.detail === 3) {
      const logElement = e.target.closest(`.log`);
      if (logElement != null) {
        window.getSelection().empty();
        const range = document.createRange();
        range.selectNode(logElement);
        window.getSelection().addRange(range);
      }
    } else {
      this._logsCtrl.clearSelection();
    }
  }

  /**
   * This function is called by `this._logsCtrl` whenever the selection changes.
   *
   * It forces follow to stop, and renders the visible logs again to show their new selection state.
   */
  _onSelectionChanged() {
    this._rowsStale = true;
    this._logsRef.value?.releasePin();
    this._setFollow(false);
  }

  _onSelectAll() {
    this._logsCtrl.selectAll();
  }

  // endregion

  // region Copy and inspect

  /**
   * This event handler captures the Ctrl+C native shortcut for copy to clipboard.
   * It takes the browser text selection as input.
   * Both plain text and html version of this text selection are put in the clipboard.
   *
   * @param {ClipboardEvent} e
   */
  _onCopy(e) {
    const lines = document
      .getSelection()
      .toString()
      .split(/[\r\n]+/gm);
    const data = prepareLinesOfCodeForClipboard(lines);
    e.clipboardData.setData('text/plain', data.text);
    e.clipboardData.setData('text/html', data.html);
    e.preventDefault();
  }

  /**
   * This event handler is called when the copy button is clicked.
   * It takes the logic selection (done with the gutter) as input.
   * Both plain text and html version of this text selection are put in the clipboard.
   */
  _onCopySelectionToClipboard() {
    if (this._logsCtrl.isSelectionEmpty()) {
      return;
    }

    const lines = this._logsCtrl.getSelectedLogs().map((log) => {
      const ts = this._dateDisplayer.format(log.date);
      const meta =
        log.metadata
          ?.map((metadata) => ({ metadata, metadataRendering: getMetadataRendering(metadata, this.metadataRenderers) }))
          .filter(({ metadataRendering }) => !metadataRendering.hidden)
          .map(({ metadata, metadataRendering }) => getMetadataText(metadata, metadataRendering)) ?? [];
      const msg = stripAnsi(log.message);
      return [ts, ...meta, msg].filter((t) => t?.length > 0).join(' ');
    });

    const data = prepareLinesOfCodeForClipboard(lines);

    copyToClipboard(data.text, data.html).then(() => {
      notifySuccess(i18n('cc-logs.copied', { count: lines.length }));
    });
  }

  _onInspectLogButtonClick() {
    if (this._logsCtrl.isSelectionEmpty()) {
      return;
    }

    const selectedLog = this._logsCtrl.getSelectedLogs()[0];
    this.dispatchEvent(new CcLogInspectEvent(selectedLog));

    // Inspecting makes the host clear the message filter, which rebuilds the displayed list asynchronously (the new
    // `message-filter` only reaches us on a later update). We therefore cannot scroll now: we remember the inspected
    // log and scroll to it once that filter-clearing update has landed (see `updated()`), reading its index from the
    // list that is actually displayed at that point.
    this._logToScrollIntoView = selectedLog;
  }

  // endregion

  /** @param {PropertyValues<CcLogs>} changedProperties */
  willUpdate(changedProperties) {
    if (changedProperties.has('dateDisplay') || changedProperties.has('timezone')) {
      this._dateDisplayer = new DateDisplayer(this.dateDisplay, this.timezone);
    }
    if (changedProperties.has('logs')) {
      this.clear();
      this.appendLogs(this.logs);
    }
    if (changedProperties.has('limit')) {
      this._logsCtrl.limit = this.limit;
    }
    if (
      changedProperties.has('messageFilter') ||
      changedProperties.has('messageFilterMode') ||
      changedProperties.has('metadataFilter')
    ) {
      this._logsCtrl.filter = {
        message: isStringEmpty(this.messageFilter) ? null : { value: this.messageFilter, type: this.messageFilterMode },
        metadata: this.metadataFilter,
      };
    }
    // The first update renders every row anyway.
    if (
      this.hasUpdated &&
      (changedProperties.has('wrapLines') ||
        changedProperties.has('stripAnsi') ||
        changedProperties.has('dateDisplay') ||
        changedProperties.has('timezone') ||
        changedProperties.has('metadataRenderers'))
    ) {
      this._rowsStale = true;
    }
  }

  /** @param {PropertyValues<CcLogs>} changedProperties */
  updated(changedProperties) {
    const list = this._logsRef.value;

    // Before the items: the list renders its first items right away, at the start or pinned to the end.
    if (changedProperties.has('follow') && this.follow !== list.pinned) {
      if (this.follow) {
        list.pinTo('end');
      } else {
        list.releasePin();
      }
    }

    this._syncItems(list);

    if (this._rowsStale) {
      this._rowsStale = false;
      list.refresh();
    }

    if (this._logToScrollIntoView != null && changedProperties.has('messageFilter')) {
      const logIndex = this._logsCtrl.getList().indexOf(this._logToScrollIntoView);
      this._logToScrollIntoView = null;
      if (logIndex >= 0) {
        list.scrollToIndex(logIndex, { block: 'center' });
      }
    }
  }

  render() {
    return html`
      <div class="wrapper">
        <cc-virtualizer
          ${ref(this._logsRef)}
          class="logs_container"
          tabindex="0"
          .pin=${'end'}
          .pinThreshold=${FOLLOW_SCROLL_THRESHOLD}
          .overscan=${OVERSCAN_PX}
          .recycle=${'position'}
          .renderItem=${this._renderRow}
          @cc-virtualizer-pin-change=${this._onPinChange}
          @cc-virtualizer-range-change=${this._onRangeChange}
          @click=${this._inputCtrl.onClick}
          @keydown=${this._inputCtrl.onKeyDown}
          @keyup=${this._inputCtrl.onKeyUp}
          @copy=${this._onCopy}
          @focus=${this._onFocusLogsContainer}
        ></cc-virtualizer>
        ${!this._logsCtrl.isSelectionEmpty()
          ? html` <div class="floating_buttons">
              <cc-button .icon=${iconCopy} @cc-click=${this._onCopySelectionToClipboard}>
                ${i18n('cc-logs.copy')}
              </cc-button>
              ${!isStringEmpty(this.messageFilter)
                ? html`
                    <cc-button .icon=${iconInspect} @cc-click=${this._onInspectLogButtonClick}>
                      ${i18n('cc-logs.inspect')}
                    </cc-button>
                  `
                : ''}
            </div>`
          : null}
      </div>
    `;
  }

  /**
   * The `renderItem` of the list: the row of `cc-logs`, rendered into a recycled element.
   *
   * @param {Log} log
   * @param {number} index
   * @param {HTMLElement} [recycled]
   * @return {HTMLElement}
   */
  _renderRow(log, index, recycled) {
    const row = recycled ?? document.createElement('p');
    const wrap = this.wrapLines;
    const selected = this._logsCtrl.isSelected(index);
    const className = `log${selected ? ' selected' : ''}${wrap ? ' wrap' : ''}`;
    if (row.className !== className) {
      row.className = className;
    }
    if (row.dataset.index !== String(index)) {
      row.dataset.index = String(index);
    }
    const selectButtonLabel = selected
      ? i18n('cc-logs.unselect-button.label', { index: index + 1 })
      : i18n('cc-logs.select-button.label', { index: index + 1 });

    /* eslint-disable lit-a11y/click-events-have-key-events */
    render(
      html`<span class="gutter" @mousedown=${this._onMouseDownGutter} @click=${this._inputCtrl.onClickLog}>
          <button
            class="select_button"
            title="${selectButtonLabel}"
            aria-label="${selectButtonLabel}"
            aria-pressed=${selected}
            tabindex="-1"
            @click=${this._inputCtrl.onClickLog}
            @focus=${this._onFocusLog}
          >
            <cc-icon .icon=${iconSelected} size="xs"></cc-icon>
          </button>
        </span>
        ${this._renderLogTimestamp(log)}
        <span class="log--right ${wrap ? 'wrap' : ''}"
          >${this._renderLogMetadata(log)}${this._renderLogMessage(log)}</span
        >`,
      row,
      { host: this },
    );
    return row;
  }

  /** @param {Log} log */
  _renderLogTimestamp(log) {
    if (this._dateDisplayer.display === 'none') {
      return null;
    }
    return html`<span class="date">
      ${this._dateDisplayer.formatAndMapParts(log.date, (k, v) => html`<span class="${k}">${v}</span>`)}
    </span>`;
  }

  /**
   * @param {Log} log
   */
  _renderLogMetadata(log) {
    if (log.metadata == null || log.metadata.length === 0) {
      return null;
    }

    const metadata = log.metadata.map((metadata) => this._renderMetadata(metadata)).filter((t) => t != null);

    if (metadata.length === 0) {
      return null;
    }

    // keep this on one line to make sure we do not break the white-space css rule
    return html`<span class="metadata--wrapper">${join(metadata, html`&nbsp;`)}</span>`;
  }

  /**
   * @param {Metadata} metadata
   */
  _renderMetadata(metadata) {
    const rendered = getRenderedMetadata(metadata, this.metadataRenderers);
    if (rendered == null) {
      return null;
    }

    const classInfo = {
      metadata: true,
      strong: rendered.rendering.strong,
      [rendered.rendering.intent]: true,
    };

    // Keep this in one line to avoid any extra whitespace.
    return html`<span class="${classMap(classInfo)}" style="min-width: ${rendered.size}ch;">${rendered.text}</span>`;
  }

  /**
   * @param {Log} log
   */
  _renderLogMessage(log) {
    // keep this on one line to make sure we do not break the white-space css rule
    return html`<span class="message">${this.stripAnsi ? stripAnsi(log.message) : ansiToLit(log.message)}</span>`;
  }

  static get styles() {
    return [
      ...ansiStyles,
      unsafeCSS(`:host {${DEFAULT_PALETTE_STYLE}}`),
      // language=CSS
      css`
        :host {
          background-color: var(--cc-color-bg-default, #fff);
          border: 1px solid var(--cc-color-border-neutral, #aaa);
          border-radius: var(--cc-border-radius-small, 0.25em);
          display: block;
          overflow: hidden;

          --font-size: 0.875em;
        }

        :focus {
          outline: var(--cc-focus-outline, #000 solid 2px);
          outline-offset: var(--cc-focus-outline-offset, 2px);
        }

        .wrapper {
          display: flex;
          flex-direction: column;
          height: 100%;
          position: relative;
        }

        .logs_container {
          flex: 1;
          font-family: var(--cc-ff-monospace, monospace);
          font-size: var(--font-size);
          min-height: 0;
        }

        .log {
          align-items: center;
          display: flex;
          gap: var(--cc-spacing-3, 0.5em);
          margin: 0;
          /* When lines are not wrapped, the line grows to fit its content so it can be scrolled horizontally,
             while still being at least as wide as the viewport (so hover/selection backgrounds span the full width). */
          min-width: 100%;
          width: max-content;

          /* We don't need em here. At least with px we avoid strange blinking effect. */
          --spacing: 2px;
          --gutter-size: 1.5em;
        }

        /* When lines are wrapped, the line is constrained to the viewport width so its content wraps. */
        .log.wrap {
          width: 100%;
        }

        .log:hover {
          background-color: var(--cc-color-ansi-background-hover);
        }

        .log.selected {
          background-color: var(--cc-color-ansi-background-selected);
        }

        .date,
        .log--right {
          line-height: var(--gutter-size);
          padding: var(--spacing) 0;
        }

        .log--right {
          white-space: pre;
        }

        .log--right.wrap {
          white-space: pre-wrap;
        }

        .gutter {
          align-self: stretch;
          border-right: 1px solid var(--cc-color-ansi-foreground);
          cursor: pointer;
          flex: 0 0 auto;
        }

        .select_button {
          align-items: center;
          background: none;
          border: 0;
          color: var(--cc-color-ansi-foreground);
          cursor: pointer;
          display: flex;
          /* Buttons get their font size from the user agent, not from their parent. Without this, the em unit of
             --gutter-size resolves against that fixed size, and the gutter stops following the log text. */
          font-size: inherit;
          height: var(--gutter-size);
          justify-content: center;
          margin: var(--spacing);
          outline-offset: 0;
          padding: 0;
          width: var(--gutter-size);
        }

        .select_button cc-icon {
          color: #737373;
          opacity: 0;
        }

        .log:hover cc-icon,
        .select_button:focus cc-icon {
          opacity: 1;
        }

        .select_button[aria-pressed='true'] cc-icon {
          color: var(--cc-color-text-primary, #000);
          opacity: 1;
        }

        .floating_buttons {
          position: absolute;
          right: 1em;
          top: 0.5em;
        }

        .metadata {
          display: inline-block;
        }

        .metadata--wrapper {
          margin-right: var(--font-size);
        }

        .strong {
          font-weight: bold;
        }

        .neutral {
          color: var(--cc-color-ansi-foreground);
        }

        .info {
          color: var(--cc-color-ansi-blue);
        }

        .success {
          color: var(--cc-color-ansi-green);
        }

        .warning {
          color: var(--cc-color-ansi-yellow);
        }

        .danger {
          color: var(--cc-color-ansi-red);
        }

        .date {
          align-self: start;
          white-space: nowrap;
        }

        .milliseconds,
        .separator,
        .timezone {
          opacity: 0.7;
        }
      `,
    ];
  }
}

// eslint-disable-next-line wc/tag-name-matches-class
window.customElements.define('cc-logs-beta', CcLogs);
