# cc-logs on cc-virtualizer: benchmark report (2026-12-03 to 2026-12-04)

What was measured while moving `cc-logs` from TanStack Virtual to `cc-virtualizer`, then while making it stream, keep
and load more logs. Every table below comes from the JSON files of `results/`, named after each section.

## Summary

- **`cc-virtualizer` against TanStack Virtual**: following the end works again after a scroll up, streaming costs 25 to
  60 % less CPU in Chromium and keeps 57 to 60 fps at 10,000 logs/s where TanStack drops to 39 fps, `wrap-lines`
  mounts 100,000 logs 4 times faster and scrolls at 60 fps, and resizing throws no more `ResizeObserver` loop errors.
- **Memory**: the JS heap `cc-logs` keeps per log went from 358 B to 213 B (application runtime logs), 301 B to 211 B
  (add-on runtime logs), 311 B to 123 B (access logs).
- **Garbage collection**: Firefox is the browser that suffers, and the garbage comes from the stream, not from the
  logs kept. Half of it was the SSE parser of `@clevercloud/client`. With a chunk parser in the client, no promise per
  log and the dates formatted once per second, Firefox at 5,000 logs/s goes from 269 to 27 ms/s of minor collections
  and keeps up with 10,000 logs/s, which it could not do.
- **Loading history**: asking the API for 1,000 logs every 50 ms instead of 10 keeps the page fluid in the three
  browsers, for a load of about 5 s instead of 2 s for 100,000 logs.
- **Handing the logs to the view**: the batch of `LogsStream` must stay, each one renders the smart component again,
  and without it the page stops responding at 10,000 logs/s in Chromium and WebKit. Every 50 ms instead of 500 ms
  costs nothing measurable.
- **A limit of 100,000 logs holds**: the garbage collection pauses barely depend on the limit, and the message filter
  shows its result within 40 ms of a keystroke at worst.

## Set-up

- Headless Chromium, Firefox and WebKit, in the Playwright 1.60 image, on an AMD Ryzen AI 9 HX 370.
- `pnpm bench` (`bench/run.js`): `cc-virtualizer` and `cc-logs` alone on a page, fed directly, for the comparison with
  TanStack and the memory per log.
- `bench/gc.js`: logs streamed through the whole path of the console but the network: an SSE response from a mocked
  `fetch`, the stream of `@clevercloud/client`, `LogsStream`, the conversion of `cc-logs-app-runtime`, then `cc-logs`,
  full up to its limit. Main-thread garbage collection pauses come from a trace in Chromium, `JS_GC_PROFILE` in
  Firefox and `JSC_logGC` in WebKit. `--smart` mounts the real `cc-logs-app-runtime-beta` instead, against a mocked
  API.
- Unless stated otherwise: application runtime logs, 100,000 logs kept, median of 3 runs. Firefox varies by up to
  ±40 % between runs; differences under about 10 % are noise.

## cc-virtualizer against TanStack Virtual

`results/virtualizer/`, one run per case, `wrap-lines` off and on. `cc-logs` as it shipped (`@tanstack/lit-virtual`)
against a copy of `cc-logs` where only the virtualization changed, on the first version of `cc-virtualizer`, in its two
modes: `recycle="item"` (an element stays with its log) and `recycle="position"` (an element stays at its place and
shows the log now there, except the rows holding the focus or the text selection), the mode `cc-logs` now uses.

Where `cc-virtualizer`, in both modes, is better:

- Follow again: after scrolling up while streaming, scrolling back to the end follows again. With TanStack, it never
  did in this benchmark, in every browser; in use, it did not always follow again.
- Stream in Chromium: CPU -25 to -60 % from 100 logs/s, 60 fps at 10,000 logs/s where TanStack drops to 55 fps. In
  Firefox, 57-60 fps at 10,000 logs/s where TanStack drops to 39-41 fps; with `wrap-lines`, TanStack misses the last
  log at 100 and 1,000 logs/s (5.5 to 7.6 px off).
- `wrap-lines`: mount of 100,000 logs in 33-65 ms instead of 137-259 ms; scroll at 60 fps where TanStack runs at 39
  (Firefox) and 55 fps (WebKit); a width resize keeps the top log, where TanStack moves it by 19 (Chromium) and 116
  logs (Firefox).
- No `ResizeObserver loop completed with undelivered notifications`: TanStack throws it 30 times out of 120 frames of
  height resize, in every browser, and 4 to 7 times on a width resize with `wrap-lines`.

`recycle="position"` against `recycle="item"`: in WebKit without `wrap-lines`, scroll at 59 fps instead of 46, stream
at 59-61 fps instead of 42-49 at 1,000 and 10,000 logs/s, for 5 to 20 % more CPU (every row renders again when the
window moves). Elsewhere, the same frame rates, and the same results on every correctness check.

Both failed to mount 1,000,000 logs: `LogsController` appended with `push(...logs)`, which overflows the stack.

## Memory kept per log

`pnpm bench`, `memory` scenario: twice the limit of logs streamed into `cc-logs`, so that the front trim runs too,
through the JSON text of an SSE message, the reshaping of the stream command and the conversion of the smart
component. JS heap per log, Chromium, 100,000 logs, the empty case subtracted, one run per step. These runs were not
kept as JSON.

| Change | Application runtime | Add-on runtime | Access |
| --- | ---: | ---: | ---: |
| Before | 358 B | 301 B | 311 B |
| One frozen metadata array per instance (one empty array for add-on logs) | 286 B | 285 B | |
| Metadata objects from a cache per name, of the last 1,000 values | | | 197 B |
| A timestamp instead of a `Date` | 246 B | 245 B | 157 B |
| No `id`: `cc-virtualizer` keys the logs by identity | 218 B | 217 B | 129 B |
| No copy of the list while no filter applies | 213 B | 211 B | 123 B |

Sharing the metadata array of access logs too, per combination of values, saved 7 B more: not done.

## Garbage collection while streaming

`results/gc/`. `cc-logs` full up to its limit, a live stream at a constant rate.

### Where the garbage comes from

Chromium sampling heap profiler, objects collected by both collectors included, 10,000 logs, 1,000 logs/s, 10 s.
Bytes allocated per log, the mocked SSE response (about 190 B) excluded:

| Source | Before | After |
| --- | ---: | ---: |
| SSE parsing (`fetch-event-stream`: line stream, `split()`, async generator) | ≈ 1,900 | ≈ 650 (chunk parser) |
| `JSON.parse` of the message | ≈ 500 | ≈ 510 |
| `transformApplicationRuntimeLog` + `normalizeDate` of the client | ≈ 240 | ≈ 230 |
| `CcStream._onMessage` (`new Date()`, debug objects built even when debug is off) | ≈ 140 | ≈ 140 |
| `LogsStream` and `_convertLog` promises | ≈ 400 | 0 |
| Date formatting of the new rows (`Intl.DateTimeFormat.formatToParts`) | ≈ 140 | ≈ 30 |
| **Total** | **4,239** | **2,295** |

About 4.2 KB are allocated per log, for about 210 B kept.

### Streaming, keeping, or rendering

`gc/sinks.json`, one run each. The logs are dropped (`none`), kept as the last 100,000 logs without rendering, as
objects, as columns, or with their messages in a UTF-8 byte ring (`arena`), or kept and rendered (`cc-logs`). Main
thread pauses, ms per second, 5,000 logs/s:

| Browser | none | objects | columnar | arena | cc-logs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium, minor + major | 5.2 | 7.2 | 6.9 | 5.9 | 7.3 |
| Firefox, minor + major | 127 | 231 | 144 | 162 | 164 |
| Firefox, longest major slice (ms) | 48 | 50 | 59 | 52 | 56 |
| WebKit, minor + major | 4.5 | 3.0 | 3.3 | 4.1 | 3.6 |

Dropping the logs leaves most of the garbage collection time: it comes from the stream. Columns or a byte arena would
save some memory, not pauses.

### Changes, one by one

`gc/changes-*.json`, cumulative: `x1` is the chunk SSE parser (a change of `@clevercloud/client`, released in
12.6.14, measured here by replacing `fetch-event-stream`), `x2` the conversion without a promise per log, `x3` the dates
formatted once per second.

| Browser | Rate | Variant | Minor (ms/s) | Minor max (ms) | Major (ms/s) | Major max (ms) | Frame max (ms) | Frames > 50 ms |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chromium | 1,000 | before | 1.7 | 8.7 | 0.8 | 2.7 | 16.8 | 0 |
| Chromium | 1,000 | x2 + x3 | 1.8 | 9.4 | 0.8 | 3.5 | 16.8 | 0 |
| Chromium | 1,000 | x1 + x2 + x3 | 0.3 | 2.7 | 1.8 | 2.3 | 16.8 | 0 |
| Chromium | 5,000 | before | 4.2 | 9.0 | 2.3 | 6.3 | 16.8 | 0 |
| Chromium | 5,000 | x2 + x3 | 4.5 | 9.9 | 2.4 | 5.0 | 16.8 | 0 |
| Chromium | 5,000 | x1 + x2 + x3 | 1.1 | 3.2 | 1.8 | 6.8 | 16.8 | 0 |
| Firefox | 1,000 | before | 15.8 | 6.7 | 6.6 | 23 | 17.5 | 0 |
| Firefox | 1,000 | x2 + x3 | 14.5 | 14.3 | 5.1 | 14 | 17.1 | 0 |
| Firefox | 1,000 | x1 + x2 + x3 | 4.3 | 12.1 | 2.3 | 10 | 17.5 | 0 |
| Firefox | 5,000 | before | 269 | 8.6 | 23.0 | 51 | 50.4 | 3 |
| Firefox | 5,000 | x2 + x3 | 138 | 7.3 | 31.3 | 45 | 50.2 | 1 |
| Firefox | 5,000 | x1 only | 51.1 | 6.4 | 15.7 | 30 | 33.2 | 0 |
| Firefox | 5,000 | x1 + x2 + x3 | 27.3 | 7.3 | 9.8 | 18 | 17.4 | 0 |
| WebKit | 1,000 | before | 1.6 | 1.8 | 0.0 | 0.0 | 18.0 | 0 |
| WebKit | 1,000 | x1 + x2 + x3 | 1.1 | 1.8 | 0.0 | 0.0 | 18.0 | 0 |
| WebKit | 5,000 | before | 3.2 | 2.7 | 0.4 | 2.0 | 19.0 | 0 |
| WebKit | 5,000 | x1 + x2 + x3 | 2.9 | 1.8 | 0.4 | 2.2 | 23.0 | 0 |

### High rates

`gc/high-rates-before.json` and `gc/high-rates-after.json`, before and after `x1 + x2 + x3`, median of 2 runs:

| Browser | Rate | Before | After |
| --- | ---: | --- | --- |
| Chromium | 20,000 | minor 21 ms/s, longest pause 10 ms | minor 3 ms/s, longest pause 8 ms |
| Firefox | 10,000 | does not keep up: the page never gets idle again | keeps up; longest major slice 42 ms, 1 frame over 50 ms |
| Firefox | 20,000 | does not keep up | 5.3 s freeze: still beyond what it can take |
| WebKit | 20,000 | minor 6 ms/s, longest pause 2 ms | unchanged |

### The limit

`gc/limits.json`, after `x1 + x2 + x3`, 5,000 logs/s, median of 2 runs:

| Limit | Chromium longest pause (ms) | Firefox longest pause (ms) | WebKit longest pause (ms) |
| ---: | ---: | ---: | ---: |
| 10,000 | 4.1 | 27 | 2.3 |
| 100,000 | 7.5 | 25 | 2.5 |
| 300,000 | 12.2 | 9.5 (no major collection in the 8 s window) | 2.0 |

Raising the limit is a memory question, not a pause one.

## Lighter SSE parsing in @clevercloud/client

`results/client/`. Two changes to the client, on top of 12.6.13, measured one at a time, then packed and installed.
Both are released in 12.6.14:

| Step | Change | Allocated per log |
| --- | --- | ---: |
| 12.6.13 | | 3,716 B |
| chunk parser | parse each chunk of an event stream at once | 1,797 B |
| no debug data | build the debug data of a message only when debug is on | 1,679 B |
| 12.6.14 | both, packed and installed | 1,664 B |

Chromium sampling heap profiler, 10,000 logs, 1,000 logs/s, the mocked response (about 185 B) included. The chunk
parser scans each decoded chunk with `indexOf` and hands its messages to the callback synchronously: no
`TransformStream` read, promise and result object per line, no regular expression and substrings per line, no async
generator step per message. It was checked against `fetch-event-stream` on 100,000 random streams cut into random
chunks: no difference.

Live stream, main-thread pauses:

| Browser | Rate | Client | Minor (ms/s) | Minor max (ms) | Major (ms/s) | Major max (ms) | Frame max (ms) |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Chromium | 1,000 | 12.6.13 | 2.2 | 9.5 | 0.8 | 3.1 | 16.8 |
| Chromium | 1,000 | 12.6.14 | 0.5 | 3.6 | 0.9 | 2.7 | 16.8 |
| Chromium | 5,000 | 12.6.13 | 5.3 | 14.4 | 2.3 | 6.2 | 16.8 |
| Chromium | 5,000 | 12.6.14 | 0.9 | 4.1 | 1.7 | 3.1 | 16.8 |
| Firefox | 1,000 | 12.6.13 | 12.0 | 10.5 | 6.3 | 19 | 17.5 |
| Firefox | 1,000 | 12.6.14 | 2.8 | 12.4 | 1.6 | 9 | 17.4 |
| Firefox | 5,000 | 12.6.13 | 93.7 | 7.2 | 28.1 | 48 | 49.3 |
| Firefox | 5,000 | 12.6.14 | 10.6 | 6.5 | 5.7 | 10 | 17.1 |
| WebKit | 1,000 | 12.6.13 | 1.4 | 1.4 | 0.0 | 0.0 | 18.0 |
| WebKit | 1,000 | 12.6.14 | 0.7 | 1.4 | 0.0 | 0.0 | 18.0 |
| WebKit | 5,000 | 12.6.13 | 3.4 | 2.4 | 0.0 | 0.0 | 18.0 |
| WebKit | 5,000 | 12.6.14 | 2.4 | 2.3 | 0.3 | 1.9 | 17.0 |

The chunk parser makes the whole difference; the debug data removes 7 % of the allocations, within the noise of the
pauses. Every step is in its own file.

## Loading history

`results/client/history-*.json`: a past date range of 100,000 logs loaded into an empty `cc-logs`, the mocked API
sending as fast as the throttle of the request allows (`elements/milliseconds`). Median of 2 runs.

| Browser | Throttle | Client | Load (s) | fps | Frame max (ms) | Frames > 50 ms | Frames > 100 ms |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Chromium | 1000/10 | 12.6.13 | 2.6 | 38 | 50 | 3 | 0 |
| Chromium | 1000/10 | 12.6.14 | 2.0 | 50 | 34 | 0 | 0 |
| Chromium | 1000/50 | 12.6.13 | 5.3 | 60 | 50 | 4 | 0 |
| Chromium | 1000/50 | 12.6.14 | 5.5 | 60 | 33 | 0 | 0 |
| Chromium | 1000/100 | 12.6.14 | 10.3 | 60 | 17 | 0 | 0 |
| Firefox | 1000/10 | 12.6.13 | 9.3 | 7.6 | 216 | 69 | 46 |
| Firefox | 1000/10 | 12.6.14 | 1.6 | 18 | 100 | 20 | 1 |
| Firefox | 1000/50 | 12.6.13 | 10.3 | 13 | 301 | 70 | 37 |
| Firefox | 1000/50 | 12.6.14 | 5.2 | 54 | 34 | 0 | 0 |
| Firefox | 1000/100 | 12.6.14 | 10.1 | 58 | 50 | 8 | 0 |
| Firefox | 500/100 | 12.6.13 | 20.4 | 54 | 84 | 35 | 0 |
| Firefox | 500/100 | 12.6.14 | 20.2 | 60 | 33 | 0 | 0 |
| WebKit | 1000/10 | 12.6.13 | 4.0 | 29 | 91 | 4 | 0 |
| WebKit | 1000/10 | 12.6.14 | 2.9 | 39 | 52 | 1 | 0 |
| WebKit | 1000/50 | 12.6.14 | 5.2 | 49 | 65 | 4 | 0 |
| WebKit | 1000/100 | 12.6.14 | 10.4 | 57 | 70 | 14 | 0 |

With 12.6.13, Firefox cannot load faster than about 10,000 logs/s, whatever the throttle, and needs 500/100 (20 s for
100,000 logs) to stay fluid. With the lighter client, it loads at 60,000 logs/s at 1000/10 and stays fluid at 1000/50,
the throttle the logs streams now ask for. The frames over 50 ms left in WebKit do not come from its garbage
collector, whose pauses stay under 3 ms.

## Handing the logs to the view

`results/buffer/`. `LogsStream` hands the logs to the view by batch; the timeout of the batch is set to 16, 50 or
500 ms, or `none`: every log appended on its own.

With `cc-logs` alone (`cc-logs-live.json`, `cc-logs-history.json`), the batch makes no measurable difference at 1,000
and 5,000 logs/s: `cc-virtualizer` renders once per frame however many appends it gets. Each batch, however, also
builds a new state for the smart component, which renders its whole template again. With the real
`cc-logs-app-runtime-beta` (`smart-live.json`):

| Browser | Rate | Batch | Renders/s | fps | Frame max (ms) | Minor (ms/s) |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Chromium | 5,000 | none | 91 | 59.7 | 50 | 3.4 |
| Chromium | 5,000 | 16 ms | 45 | 60 | 16.8 | 2.2 |
| Chromium | 5,000 | 50 ms | 16 | 60 | 16.8 | 1.4 |
| Chromium | 5,000 | 500 ms | 2 | 60 | 16.8 | 0.8 |
| Chromium | 10,000 | none | does not respond | | | |
| Chromium | 10,000 | 16 ms | 45 | 60 | 16.8 | 2.8 |
| Chromium | 10,000 | 50 ms | 16 | 60 | 16.8 | 1.6 |
| Chromium | 10,000 | 500 ms | 2 | 60 | 16.8 | 0.7 |
| Firefox | 5,000 | none | 87 | 60 | 17.2 | 18.1 |
| Firefox | 5,000 | 50 ms | 18 | 60 | 17.3 | 10.7 |
| Firefox | 5,000 | 500 ms | 2 | 60 | 17.2 | 10.6 |
| Firefox | 10,000 | none | 88 | 59.8 | 33.2 | 25.7 |
| Firefox | 10,000 | 16 ms | 44 | 60 | 17.2 | 20.9 |
| Firefox | 10,000 | 50 ms | 18 | 60 | 17.4 | 20.4 |
| Firefox | 10,000 | 500 ms | 2 | 60 | 17.5 | 18.4 |
| WebKit | 5,000 | none | 68 | 62.2 | 24 | 8.1 |
| WebKit | 5,000 | 50 ms | 16 | 62.2 | 22 | 4.4 |
| WebKit | 5,000 | 500 ms | 2 | 62.0 | 21 | 2.9 |
| WebKit | 10,000 | none | does not respond | | | |
| WebKit | 10,000 | 16 ms | 38 | 62.2 | 22 | 6.0 |
| WebKit | 10,000 | 50 ms | 16 | 62.2 | 21 | 5.1 |
| WebKit | 10,000 | 500 ms | 2 | 62.1 | 25 | 3.6 |

"Does not respond": the page did not answer within 30 s after the end of the measure, in each of the 3 runs; why was
not investigated. At 1,000 logs/s, every variant keeps 60 fps. Loading history (`smart-history.json`) does not depend
on the batch: the API already sends 1,000 logs every 50 ms, and the smart component renders about 20 times per second
even without a batch. The logs streams now hand the logs every 50 ms.

## Filtering 100,000 logs

`results/buffer/filter.json`: `cc-logs` full, a stream of 1,000 logs/s running, `amet elit` typed one character at a
time in the message filter (`am.t\s+el` in regex mode), as `cc-logs-message-filter` sets it, without a debounce. Time
from each change to the frame that shows its result, so about 17 ms at best:

| Browser | 10,000 logs: mean / max (ms) | 100,000 logs: mean / max (ms) |
| --- | --- | --- |
| Chromium | 17 / 19 | 18 / 19 |
| Firefox | 19 / 24 | 23 to 29 / 39 |
| WebKit | 19 / 26 | 22 to 27 / 40 |

The three modes (`loose`, `strict`, `regex`) cost the same. Clearing the filter takes 20 to 26 ms.

## Left to do

1. **`@clevercloud/client`: avoid the copy of every log by `transform…Log()` and the parsing then formatting of its
   date by `normalizeDate()`**: about 230 B per log. The `CcStreamEvent` dispatched per log could go too. Not measured.
2. **`LogsController`: append without `push(...logs)`**, which overflows the stack for about a million logs at once.

## Limits of these measures

- The network is mocked: the browser does not decode a real response, and the mocked API sends exactly what the
  throttle allows. How fast the real API sends history is not measured. A real network may deliver smaller chunks,
  one log each at low rates.
- The smart component measured is `cc-logs-app-runtime`; `cc-logs-addon-runtime` and `cc-logs-app-access` share
  `LogsStream` and the same kind of template, not measured.
- Chromium's major pauses include the incremental marking steps of its main thread, Firefox's are its slices, WebKit's
  the stop-the-world increments of its collections: they compare a browser with itself, less across browsers.
- A batch tied to the frame (`requestAnimationFrame`) instead of a timeout was not measured; 16 ms is the closest
  variant.
