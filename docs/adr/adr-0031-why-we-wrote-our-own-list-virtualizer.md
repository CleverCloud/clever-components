---
kind: '📌 Architecture Decision Records'
---

# ADR-0031: Why we wrote our own list virtualizer

🗓️ 2026-12-04 · ✍️ Pierre DE SOYRES (with AI)

## Context

`cc-logs` shows the logs of an application as they stream in.
It can hold 100,000 logs or more.
Only the logs in view are in the DOM: a virtualizer decides which ones.

The needs of `cc-logs` are specific:

* Logs have different heights, and `wrap-lines` changes them with the width.
* New logs arrive at the end, many times per second.
* Old logs leave from the start, once the limit is reached.
* The view follows the end, until the user scrolls up.
* Scrolling back to the end follows again.
* The log under the user's eyes must not move: not when logs arrive, not when the view is resized.
* The focus and the text selection must survive scrolling.
* It must work in Chromium, Firefox and WebKit, inside a Lit component.

`cc-logs` first used `@lit-labs/virtualizer`, then TanStack Virtual.
TanStack did the windowing, and `cc-logs` did the rest:

* a size estimator, and a loop to measure the logs again;
* the realignment of the size cache when old logs leave (the cache is keyed by index);
* the capture and the restore of the scroll position;
* the detection of a user scroll, to stop or resume following;
* reads of TanStack private fields.

That code grew with each bug:

* Lines overlapped when old logs left.
* With `wrap-lines`, the view jumped while scrolling: three separate causes, three fixes.
* Scrolling back to the end did not always follow again.
* Resizing threw `ResizeObserver loop completed with undelivered notifications`.

## Options considered

### Keep TanStack Virtual and fix our code around it

* No new dependency to own.
* But the bugs come from the split: TanStack owns the sizes, `cc-logs` owns the scroll position.
* Each fix needs more knowledge of TanStack internals.

### Use `@lit-labs/virtualizer`

* Made for Lit.
* We used it before TanStack. In Firefox, it leaked memory while streaming: it never stops observing the rows that leave the view.
* It estimates the position of the logs it does not render: the scroll position drifts with mixed heights.
* Scrolling back to the end does not follow again.

### Use a React or Angular virtualizer

* react-virtualized, React Virtuoso, Angular CDK.
* They need their framework: not an option for Web Components.
* Measured anyway, for reference.

### Write our own

* One component owns the sizes, the scroll position and the following of the end.
* It is built for the needs above, and tested against them.
* But we own its code and its bugs.

## Decision

We wrote `cc-virtualizer`, a generic Web Component.

* It measures every rendered item, and keeps each height: 4 bytes per item.
* It renders once per frame, however many items arrive.
* It can pin the scroll position to the end, the start or an item.
* A user scroll releases the pin; scrolling back to the edge pins it again.
* It keeps the item at the top in place when items are added, removed or resized.
* With `recycle="position"`, an element stays at its place and shows the item now there: scrolling moves no element in the DOM.
* The rows holding the focus or the text selection stay with their item.

It started as a standalone TypeScript library, then moved here, in JavaScript with JSDoc types.
`cc-logs` now uses it.

## Benchmarks

Measured on an AMD Ryzen AI 9 HX 370, headless browsers, one run per case.
The comparison with other libraries used `cc-virtualizer` as a standalone library, each library set up as its documentation shows.

### Against other virtualizers

Mount: time to the first frame (ms, lower is better)

<div style="display:grid;grid-template-columns:10rem 1fr 4rem;gap:0.3rem 0.6rem;align-items:center;max-width:40rem">
<span><b>cc-virtualizer</b></span><span style="display:block;height:0.8rem;width:25%;background:#3569aa"></span><span>16 – 17</span>
<span>TanStack Virtual</span><span style="display:block;height:0.8rem;width:53%;background:#a0a7b5"></span><span>32 – 37</span>
<span>react-virtualized</span><span style="display:block;height:0.8rem;width:71%;background:#a0a7b5"></span><span>48 – 50</span>
<span>React Virtuoso</span><span style="display:block;height:0.8rem;width:73%;background:#a0a7b5"></span><span>48 – 51</span>
<span>Angular CDK</span><span style="display:block;height:0.8rem;width:73%;background:#a0a7b5"></span><span>48 – 51</span>
<span>lit-virtualizer</span><span style="display:block;height:0.8rem;width:96%;background:#a0a7b5"></span><span>48 – 67</span>
</div>

Scroll through 100,000 items: CPU in Chromium (ms per second, lower is better)

<div style="display:grid;grid-template-columns:10rem 1fr 4rem;gap:0.3rem 0.6rem;align-items:center;max-width:40rem">
<span><b>cc-virtualizer</b></span><span style="display:block;height:0.8rem;width:41%;background:#3569aa"></span><span>227</span>
<span>Angular CDK</span><span style="display:block;height:0.8rem;width:56%;background:#a0a7b5"></span><span>310</span>
<span>lit-virtualizer</span><span style="display:block;height:0.8rem;width:63%;background:#a0a7b5"></span><span>348</span>
<span>TanStack Virtual</span><span style="display:block;height:0.8rem;width:66%;background:#a0a7b5"></span><span>361</span>
<span>React Virtuoso</span><span style="display:block;height:0.8rem;width:82%;background:#a0a7b5"></span><span>451</span>
<span>react-virtualized</span><span style="display:block;height:0.8rem;width:100%;background:#a0a7b5"></span><span>550</span>
</div>

Memory kept for 1,000,000 items: JS and DOM heap in Chromium (MB, lower is better)

<div style="display:grid;grid-template-columns:10rem 1fr 4rem;gap:0.3rem 0.6rem;align-items:center;max-width:40rem">
<span>lit-virtualizer</span><span style="display:block;height:0.8rem;width:2%;background:#a0a7b5"></span><span>0.6</span>
<span><b>cc-virtualizer</b></span><span style="display:block;height:0.8rem;width:15%;background:#3569aa"></span><span>5.6</span>
<span>React Virtuoso</span><span style="display:block;height:0.8rem;width:30%;background:#a0a7b5"></span><span>10.7</span>
<span>TanStack Virtual</span><span style="display:block;height:0.8rem;width:54%;background:#a0a7b5"></span><span>19.7</span>
<span>react-virtualized</span><span style="display:block;height:0.8rem;width:72%;background:#a0a7b5"></span><span>26</span>
<span>Angular CDK</span><span style="display:block;height:0.8rem;width:100%;background:#a0a7b5"></span><span>36.2</span>
</div>

lit-virtualizer keeps nothing per item: it estimates the positions instead.

What `cc-logs` needs:

| | cc-virtualizer | lit-virtualizer | TanStack Virtual | react-virtualized | React Virtuoso | Angular CDK |
| --- | --- | --- | --- | --- | --- | --- |
| Streaming: last item shown at the bottom | ✅ up to 10,000/s | ✅ (one miss) | ⚠️ up to 100/s | ❌ 5 px off | ⚠️ up to 100/s | ⚠️ up to 1,000/s |
| Scrolled up while streaming: top item stays | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ moves up to 404 px |
| Back at the end: follows again | ✅ | ❌ | ⚠️ at 100/s only | ❌ | ⚠️ at 100/s only | ❌ |
| Width resized: top item kept | ✅ | ✅ | ❌ | ❌ 23 items off | ✅ | ❌ |
| Width resized: blank frames (of 120) | ✅ 0 | ✅ 0 | ❌ 30 | ✅ 0 | ✅ 0 | ✅ 0 |
| Works in a Web Component | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |

### In `cc-logs`, before and after

`cc-logs` on TanStack Virtual against `cc-logs` on `cc-virtualizer`, same rows, same controllers.

With `wrap-lines`, mount 100,000 logs: worst browser (ms, lower is better)

<div style="display:grid;grid-template-columns:10rem 1fr 4rem;gap:0.3rem 0.6rem;align-items:center;max-width:40rem">
<span>TanStack Virtual</span><span style="display:block;height:0.8rem;width:100%;background:#a0a7b5"></span><span>259</span>
<span><b>cc-virtualizer</b></span><span style="display:block;height:0.8rem;width:25%;background:#3569aa"></span><span>65</span>
</div>

Stream 10,000 logs per second in Firefox (fps, higher is better)

<div style="display:grid;grid-template-columns:10rem 1fr 4rem;gap:0.3rem 0.6rem;align-items:center;max-width:40rem">
<span>TanStack Virtual</span><span style="display:block;height:0.8rem;width:65%;background:#a0a7b5"></span><span>39 – 41</span>
<span><b>cc-virtualizer</b></span><span style="display:block;height:0.8rem;width:100%;background:#3569aa"></span><span>57 – 60</span>
</div>

With `wrap-lines`, scroll in Firefox (fps, higher is better)

<div style="display:grid;grid-template-columns:10rem 1fr 4rem;gap:0.3rem 0.6rem;align-items:center;max-width:40rem">
<span>TanStack Virtual</span><span style="display:block;height:0.8rem;width:65%;background:#a0a7b5"></span><span>39</span>
<span><b>cc-virtualizer</b></span><span style="display:block;height:0.8rem;width:100%;background:#3569aa"></span><span>60</span>
</div>

Also:

* Streaming in Chromium: 25 to 60 % less CPU from 100 logs per second.
* Scrolling back to the end always follows again, in every browser. On TanStack, it often did not.
* A width change no longer moves the log at the top of the view. It moved by 19 (Chromium) to 116 logs (Firefox).
* No more `ResizeObserver` loop errors. There were up to 30 in 120 frames of resize.

## Consequences

* `cc-logs` lost about 1,000 lines of code around the virtualizer.
* `@tanstack/lit-virtual` and `@tanstack/virtual-core` are no longer dependencies.
* We own about 2,100 lines of code, and 1,900 lines of tests.
* The tests of `cc-virtualizer` and `cc-logs` also run in Firefox and WebKit, in the CI.
* `cc-virtualizer` is generic: other long lists can use it.
