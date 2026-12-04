# Benchmarks

Browser benchmarks of `cc-virtualizer` and `cc-logs`, in Chromium, Firefox and WebKit, on a page with nothing but the
list (`bench/browser`). Run them with `pnpm bench`; results are written to `bench/results/` (not committed).

## Scenarios

- `mount`: time to the first rendered frame, DOM elements, memory kept by the list (10,000 to 1,000,000 items);
- `stream`: items appended in many small tasks while following the end, from 10 to 10,000 items/s: frame rate, CPU,
  whether the last item is shown at the bottom;
- `pin`: the user scrolls up while items stream in, then back down: whether the item at the top stays in place, and
  whether the list follows the end again;
- `resize`: the width or the height changes every other frame, through items scrolled to the middle or while following
  a stream: blank frames, whether the item at the top stays the same;
- `scroll`: 400 px per frame through 100,000 items of variable heights: frame rate, frames showing no item, CPU.

Implementations: `cc-virtualizer` with plain rows, `cc-logs` with the logs of `cc-logs-app-runtime`, every item in the
DOM (`naive`), and `baseline`, which renders nothing: the cost of the benchmark and of the browser itself.

## Options

`--browsers=chromium`, `--impls=cc-virtualizer,cc-logs`, `--scenarios=stream,pin`, `--rates=100,1000`, `--quick`,
`--css=<a style added to the page>`, `--query=ccLogsWrap=1` (`cc-logs` with `wrap-lines`), `--output=<directory>`.

The JavaScript heap and the DOM heap are measured in Chromium only, through the DevTools protocol. With
`--cgroup=<container>`, the CPU time and the memory of every process of a Docker container are measured too, threads
for raster and compositing included: run the three browsers there to compare them. 1,000 ms/s of CPU is a whole core.

```sh
tasks/playwright-server.sh
PW_WS_ENDPOINT=ws://127.0.0.1:3125/ pnpm bench --cgroup=clever-components-playwright
```

One run per case: differences under about 10 % are noise.

## Garbage collection

`bench/gc.js` streams logs into `cc-logs`, already full up to its limit, through the whole path of the console but the
network: the SSE response of a mocked `fetch`, the stream of `@clevercloud/client`, `LogsStream`, the conversion of
`cc-logs-app-runtime`, then `cc-logs`. Meanwhile it records the frames of the page and the pauses of the garbage
collector on its main thread, in the three browsers: from a trace in Chromium, from the output of the browser in
Firefox (`JS_GC_PROFILE`) and WebKit (`JSC_logGC`). The browsers come from `bench/gc-server.js`, which keeps that
output, run in the Playwright image:

```sh
GC_DIR=/tmp/gc bench/gc-server.sh
GC_DIR=/tmp/gc node bench/gc.js --limits=100000 --rates=1000,5000 --repeat=3
```

`--sinks=none,objects,columnar,arena` replaces `cc-logs` with nothing, or with other ways to keep the logs, to tell the
garbage of the stream from the cost of keeping and rendering the logs. `--smart` mounts the real
`cc-logs-app-runtime-beta` against a mocked API instead of `LogsStream` and `cc-logs` alone, and counts its renders.
`--buffers=none,16,50,500` sets the timeout of the buffer of `LogsStream` (`none`: every log appended on its own).
`--filter` measures the time from each keystroke in the message filter of the full `cc-logs` to the frame that shows its
result. Firefox varies a lot from one run to the next: use `--repeat`.

## Reports

`reports/README.md` reports what was measured while moving `cc-logs` to `cc-virtualizer` and tuning its logs stream;
`reports/results/` keeps the raw results of every table, as JSON.
