import { isCcHttpErrorWithStatus } from '@clevercloud/client/utils/error-utils.js';
import { Buffer } from '../buffer.js';
import { LogsProgress } from './logs-progress.js';

const USER_STREAM_CLOSE_REASON = 'cc-logs-stream-closed-by-user';
const COMPLETE_STREAM_CLOSE_REASON = 'cc-logs-stream-closed-by-completed';
const DISCARD_OVERFLOW_CLOSE_REASON = 'cc-logs-stream-closed-after-discard-overflow';
// The logs are handed to the view by batch, at most every 50 ms: each batch updates the state of the smart component,
// which renders it again. Without a batch, a live stream of 10,000 logs/s renders the smart component 70 to 90 times per
// second and the page stops responding in Chromium and WebKit. At 50 ms it renders about 16 times per second, at 60
// frames per second in Chromium, Firefox and WebKit, the garbage collections close to those of 500 ms.
const BUFFER_TIMEOUT = 50;
const LOGS_THROTTLE_ELEMENTS = 1000;
// At most 20,000 logs per second. History loads as fast as the API allows: at 100,000 logs per second (10 ms), the page
// renders at 18 to 50 frames per second while 100,000 logs load, Firefox the worst. At 20,000 per second it stays fluid
// in Chromium, Firefox and WebKit, for a load of about 5 s instead of 2 s.
const THROTTLE_PER_IN_MILLISECONDS = 50;
const MAX_RETRY_COUNT = 10;
const WAITING_TIMEOUT_LIVE = 2000;
const WAITING_TIMEOUT_COLD = 16000;

/**
 * @import { AbstractLog, LogsStreamState, LogsStreamStateRunning, LogsSse } from './logs-stream.types.js'
 * @import { DateRange } from '../date/date-range.types.js'
 */

/**
 * This class controls all the logic of connecting to a Clever Log SSE and maintaining the right state according to the stream state and logs loading progress.
 *
 * It contains two abstract methods that must be implemented:
 * * `createStream()` method is responsible for creating (and, since the underlying client resolves resource IDs
 *   asynchronously, `await`-ing) the right Clever Log SSE client.
 * * `convertLog()` method is responsible for converting the log received from the API (already reshaped by the
 *   stream command itself) into the right log Object for the view.
 *
 * The converted logs are stored in an in-memory buffer before being sent to the view.
 *
 * @template {any} R The type of the raw Log.
 * @template {AbstractLog} L The type of the transformed Log.
 * @abstract
 */
export class LogsStream {
  /**
   * The stream of the current lifecycle, `null` while it is being created and once `stop()`/`complete()` closed it.
   * @type {LogsSse<R>|null}
   */
  #logsStream = null;
  /** @type {Buffer<L>} */
  #logsBuffer;
  /** @type {LogsProgress<L>} */
  #progress;
  /** @type {LogsStreamState} */
  #streamState;
  /** @type {Timer} */
  #waitingTimer;
  /** @type {{live: number, cold: number}} */
  #waitingTimeout;
  /**
   * Incremented every time the current stream lifecycle is invalidated (`stop()`/`complete()`).
   * Used to detect and discard a stream that finished being created (`_createStream()` is async)
   * after it has already been superseded by a more recent call.
   * @type {number}
   */
  #generation = 0;
  /**
   * Whether a `pause()` was requested while the underlying stream was still being created (resolving resource ids):
   * there is no stream to pause yet. The real pause happens as soon as the stream is started.
   * @type {boolean}
   */
  #pausePending = false;
  /**
   * The state displayed before the stream started retrying, to display it back once reconnected.
   * @type {LogsStreamState|null}
   */
  #stateBeforeRetry = null;

  /**
   * @param {number} limit
   * @param {object} [config]
   * @param {{live?: number, cold?: number}} [config.waitingTimeout]
   * @param {number} [config.bufferTimeout]
   */
  constructor(limit, { waitingTimeout, bufferTimeout } = {}) {
    // The buffer receives logs so that we can append them by batch instead of one by one
    this.#logsBuffer = new Buffer(this._appendLogs.bind(this), {
      timeout: bufferTimeout ?? BUFFER_TIMEOUT,
    });

    // The current stream state
    this.#streamState = { type: 'idle' };

    // Progress controls the progression (it calculates the percentage of progress and the overflowing)
    this.#progress = new LogsProgress(limit);

    // This timer sets the state to `waitingForFirstLog` when no logs have been received since a certain amount of time.
    // It is started once the connection to the SSE is established
    // It is closed once the first log is received. And also when asked to stop or complete.
    this.#waitingTimer = new Timer(this.#onWaitingForFirstLog.bind(this));

    // waiting timeout
    this.#waitingTimeout = { live: WAITING_TIMEOUT_LIVE, cold: WAITING_TIMEOUT_COLD, ...(waitingTimeout ?? {}) };
  }

  // -- Abstract methods ------

  /**
   * @param {DateRange} _dateRange
   * @param {number} _maxRetryCount
   * @param {number} _throttleElements
   * @param {number} _throttlePerInMilliseconds
   * @return {Promise<LogsSse<R>>}
   * @protected
   * @abstract
   */
  _createStream(_dateRange, _maxRetryCount, _throttleElements, _throttlePerInMilliseconds) {
    throw new Error('Abstract method. Implement me!');
  }

  /**
   * @param {R} _rawLog The log coming from the API (already reshaped by the stream command's own converter)
   * @return {L|null|Promise<L|null>} A log that can be appended to the view or `null` if the log could not be converted
   * @protected
   * @abstract
   */
  _convertLog(_rawLog) {
    throw new Error('Abstract method. Implement me!');
  }

  // -- Public methods ------

  /**
   * Opens a new log stream with the given date range.
   * If a stream is already running, it will be stopped before starting the new one.
   *
   * @param {DateRange} dateRange
   */
  openLogsStream(dateRange) {
    this.stop();
    this._updateStreamState({ type: 'connecting' });
    void this.#start(dateRange);
  }

  /**
   * Stops the running logs stream
   */
  stop() {
    // invalidate any stream creation currently in flight (see `#start()`)
    this.#generation++;
    this.#pausePending = false;
    this.#stateBeforeRetry = null;
    this.#waitingTimer.stop();
    this.#logsStream?.close({ type: USER_STREAM_CLOSE_REASON });
    this.#logsStream = null;
    this.#logsBuffer.clear();
    this.#progress.reset();
    this._updateStreamState({ type: 'idle' });
  }

  /**
   * Pauses the logs stream
   */
  pause() {
    this.#pause('user');
  }

  /**
   * Resumes the logs stream
   */
  resume() {
    if (this.#streamState.type === 'paused') {
      // todo: add a `resuming` state (which is like a `connecting` state, but after stream has been paused)
      //       without this `resuming` state, the state will be in `running` while the SSE is trying to reconnect
      //        (which can be quite long or even fail due to timeout or whatever error occurs in the network)
      this._updateStreamState(this.#buildRunningState());
      if (this.#pausePending) {
        // the underlying stream was never actually paused (it was still being created), so there is nothing to
        // resume: just cancel the pending pause.
        this.#pausePending = false;
      } else {
        // reconnects right away, even when the stream was paused while waiting to retry
        this.#logsStream?.resume();
      }
      // the waiting timer was stopped by `pause()`. It is only relevant while waiting for the first log.
      if (this.#progress.isStarted() && this.#progress.isEmpty()) {
        this.#startWaitingTimer();
      }
    }
  }

  /**
   * Accepts overflow by resuming the stream.
   * This method has no effect if the current state is not paused with the `overflow` reason.
   */
  acceptOverflow() {
    if (this.#streamState.type === 'paused' && this.#streamState.reason === 'overflow') {
      this.resume();
    }
  }

  /**
   * Discard overflow by stopping the stream.
   * This method has no effect if the current state is not paused with the `overflow` reason.
   */
  discardOverflow() {
    if (this.#streamState.type === 'paused' && this.#streamState.reason === 'overflow') {
      this.#logsStream?.close({ type: DISCARD_OVERFLOW_CLOSE_REASON });
    }
  }

  /**
   * Marks the current progression as `completed`.
   */
  complete() {
    // invalidate any stream creation currently in flight (see `#start()`)
    this.#generation++;
    this.#pausePending = false;
    this.#stateBeforeRetry = null;
    this.#waitingTimer.stop();
    this.#logsStream?.close({ type: COMPLETE_STREAM_CLOSE_REASON });
    this.#logsStream = null;
    this.#logsBuffer.flush();
    this.#progress.complete();
    this._updateStreamState({
      type: 'completed',
      progress: this.#progress.getProgress(),
      overflowing: this.#progress.isOverflowing(),
    });
  }

  resetVisible() {
    this.#progress.resetVisible();
  }

  /**
   * @return {Date|null} The date of the last received log. Or `null` if no logs have been received.
   */
  getLastLogDate() {
    return this.#progress.getLastLogDate();
  }

  // -- Protected methods ------

  /**
   * Updates the stream state. This method is called every time the stream is to be changed.
   * Override this method if you want to be notified of stream state modification.
   *
   * @param {LogsStreamState} streamState The new stream state
   * @protected
   */
  _updateStreamState(streamState) {
    this.#streamState = streamState;
  }

  /**
   * This method is called every time a batch of logs is flushed by the logs buffer.
   *
   * @param {Array<L>} logs
   * @protected
   */
  _appendLogs(logs) {
    const overflowReached = this.#progress.progress(logs);
    if (overflowReached) {
      this.#pause('overflow');
    } else if (this.#streamState.type === 'retrying') {
      this._updateStreamState({
        ...this.#streamState,
        progress: this.#progress.getProgress(),
        overflowing: this.#progress.isOverflowing(),
      });
    } else if (this.#streamState.type !== 'paused') {
      this._updateStreamState(this.#buildRunningState());
    }
  }

  // -- Private methods ------

  /**
   * Creates a new LogsSse. Starts it and bind its lifecycle to the right methods.
   *
   * Stream creation is asynchronous (resolving resource ids can require a network round trip), so this method
   * captures the current `#generation` and re-checks it once the stream is ready: if `stop()` or a new
   * `openLogsStream()` call happened in the meantime, the freshly created stream is dropped without ever being
   * started (it holds no live connection yet, so there is nothing to close).
   *
   * @param {DateRange} dateRange
   */
  async #start(dateRange) {
    const generation = this.#generation;

    /** @type {LogsSse<R>} */
    let stream;
    try {
      stream = await this._createStream(
        dateRange,
        MAX_RETRY_COUNT,
        LOGS_THROTTLE_ELEMENTS,
        THROTTLE_PER_IN_MILLISECONDS,
      );
    } catch (error) {
      if (generation === this.#generation) {
        this.#onStreamError(error);
      }
      return;
    }

    if (generation !== this.#generation) {
      // superseded by a `stop()` or a new `openLogsStream()` call while we were creating this stream: discard it.
      return;
    }

    this.#logsStream = stream
      // stream is opened
      .onOpen(() => this.#onStreamOpened(dateRange))
      // log received in stream (already converted by the command itself)
      .onLog((rawLog) => this.#onStreamLogEvent(rawLog, generation))
      // connection lost or attempt failed, and the stream will retry (a fatal error rejects `start()` instead)
      .onRetry(({ error, retryCount, maxRetryCount }) => this.#onStreamRetry(error, retryCount, maxRetryCount));

    stream
      // start stream
      .start()
      .then((closeReason) => {
        // the stream ended normally
        if (generation === this.#generation) {
          this.#onStreamEnded(closeReason);
        }
      })
      .catch((error) => {
        // the stream ended with error
        if (generation === this.#generation) {
          this.#onStreamError(error);
        }
      });

    // the stream is connecting: it can be paused now, and will not open until resumed
    if (this.#pausePending) {
      this.#pausePending = false;
      stream.pause();
    }
  }

  /**
   * @param {DateRange} dateRange
   */
  #onStreamOpened(dateRange) {
    // the stream opens again after each resume or retry, which must not start the progression over
    if (!this.#progress.isStarted()) {
      this.#progress.start(dateRange);
      this.#startWaitingTimer();
    }

    if (this.#streamState.type === 'retrying') {
      this.#onStreamReconnected();
    }
  }

  #onStreamReconnected() {
    const stateBeforeRetry = this.#stateBeforeRetry;
    this.#stateBeforeRetry = null;

    if (!this.#progress.isEmpty()) {
      this._updateStreamState(this.#buildRunningState());
    } else if (stateBeforeRetry?.type === 'waitingForFirstLog') {
      this._updateStreamState({ type: 'waitingForFirstLog' });
    } else {
      this._updateStreamState({ type: 'connecting' });
      this.#startWaitingTimer();
    }
  }

  /**
   * @param {any} rawLog log coming from the API (already converted by the stream command)
   * @param {number} generation the generation of the stream that received the log
   */
  #onStreamLogEvent(rawLog, generation) {
    this.#waitingTimer.stop();
    const convertedLog = this._convertLog(rawLog);
    // Most conversions are synchronous: no promise per log for them, only for those that wait for something.
    if (convertedLog instanceof Promise) {
      convertedLog.then((log) => this.#onLogConverted(log, generation));
    } else {
      this.#onLogConverted(convertedLog, generation);
    }
  }

  /**
   * @param {L|null} convertedLog
   * @param {number} generation the generation of the stream that received the log
   */
  #onLogConverted(convertedLog, generation) {
    // `stop()` or `complete()` may have landed while the log was being converted
    if (convertedLog == null || generation !== this.#generation) {
      return;
    }
    if (this.#progress.isEmpty()) {
      this._appendLogs([convertedLog]);
    } else {
      this.#logsBuffer.add(convertedLog);
    }
  }

  /**
   * @param {{type: string}} event
   */
  #onStreamEnded(event) {
    // we flush the remaining logs in the buffer
    this.#logsBuffer.flush();
    // we mark the progression as completed only if the end reason is not because of a volunteer stop by the user
    if (event.type !== USER_STREAM_CLOSE_REASON) {
      this.complete();
    }
  }

  /**
   * @param {any} error the error that caused the retry
   * @param {number} retryCount the number of this retry, starting at 1
   * @param {number} maxRetryCount the maximum number of retries before the stream fails
   */
  #onStreamRetry(error, retryCount, maxRetryCount) {
    if (retryCount >= 3) {
      console.warn('logs stream is retrying after an error', error);
    }
    if (this.#streamState.type !== 'retrying') {
      this.#stateBeforeRetry = this.#streamState;
    }
    this.#waitingTimer.stop();
    this._updateStreamState({
      type: 'retrying',
      retryCount,
      maxRetryCount,
      progress: this.#progress.getProgress(),
      overflowing: this.#progress.isOverflowing(),
    });
    // the logs received before the connection loss are displayed while retrying. If they reach the overflow limit,
    // the stream is paused, which cancels the retry
    this.#logsBuffer.flush();
  }

  /**
   * @param {any} error
   */
  #onStreamError(error) {
    console.error(error);

    // we consider 404 error as a valid stream end (but still as an error when handling live date range)
    if (isCcHttpErrorWithStatus(error, 404) && !this.#progress.isLive()) {
      this.complete();
    } else {
      this._updateStreamState({
        type: 'error',
      });
    }
  }

  #onWaitingForFirstLog() {
    // this happens when we did not receive any logs since a long time after stream connection has been established
    // in live mode, it can really happen in the case of an application not logging so much
    if (this.#progress.isLive()) {
      this._updateStreamState({ type: 'waitingForFirstLog' });
    }
    // with a closed date range, we consider the stream to be completed with no logs found at all
    else {
      this.complete();
    }
  }

  /**
   * @param {'user'|'overflow'} reason
   */
  #pause(reason) {
    // the buffered logs are displayed before pausing. They may reach the overflow limit, which pauses the stream
    // for that reason instead
    this.#logsBuffer.flush();
    if (!this.#isPausable()) {
      return;
    }

    // no log will be received while paused, so the `waitingForFirstLog` detection must not run
    this.#waitingTimer.stop();
    // once resumed, the stream reconnects from scratch: what was displayed before a retry no longer matters
    this.#stateBeforeRetry = null;
    if (this.#logsStream?.state === 'closed') {
      // the stream ended: its last logs are flushed, and may reach the overflow limit, before it is completed.
      // There is nothing left to pause
    } else if (this.#logsStream != null) {
      // also while connecting (the attempt is aborted) and while waiting to retry (the retry is cancelled)
      this.#logsStream.pause();
    } else {
      // the stream is still being created: it is paused as soon as it is started
      this.#pausePending = true;
    }

    if (reason === 'user') {
      this._updateStreamState({
        type: 'paused',
        reason: 'user',
        progress: this.#progress.getProgress(),
        overflowing: this.#progress.isOverflowing(),
      });
    } else {
      this._updateStreamState({
        type: 'paused',
        reason: 'overflow',
        progress: this.#progress.getProgress(),
      });
    }
  }

  /**
   * @returns {boolean} Whether the stream is in a state `pause()` applies to
   */
  #isPausable() {
    return (
      this.#streamState.type === 'connecting' ||
      this.#streamState.type === 'waitingForFirstLog' ||
      this.#streamState.type === 'running' ||
      this.#streamState.type === 'retrying'
    );
  }

  /**
   * Starts the timer that detects that no log has been received for a while.
   */
  #startWaitingTimer() {
    this.#waitingTimer.start(this.#progress.isLive() ? this.#waitingTimeout.live : this.#waitingTimeout.cold);
  }

  /**
   * @returns {LogsStreamStateRunning}
   */
  #buildRunningState() {
    return {
      type: 'running',
      progress: this.#progress.getProgress(),
      overflowing: this.#progress.isOverflowing(),
    };
  }
}

/**
 * Class that simplifies the usage of `setTimeout` API when one want to be able to stop the timeout.
 */
class Timer {
  /** @type {any} */
  #id;

  /**
   * @param {() => void} callback
   */
  constructor(callback) {
    this._callback = callback;
  }

  /**
   * @param {number} timeout
   */
  start(timeout) {
    this.stop();
    this.#id = setTimeout(() => {
      this._callback();
      this.#id = null;
    }, timeout);
  }

  stop() {
    if (this.#id != null) {
      clearTimeout(this.#id);
      this.#id = null;
    }
  }
}
