import { html } from 'lit';
import { beforeEach, describe, expect, it } from 'vitest';
import { scrollChildIntoParent } from '../../src/lib/dom.js';
import { fixture } from '../../vitest/lit-fixture.js';
import './dom.css';

describe('dom', () => {
  beforeEach(async () => {
    // Same below-the-fold page fixture and CSS as the former HTML entry point.
    await fixture(html`
      <div>
        <div class="big"></div>
        <div class="container">${Array.from({ length: 10 }, () => html`<div class="item"></div>`)}</div>
      </div>
    `);
    window.scrollTo(0, 0);
    const container = document.querySelector('.container');
    expect(container.clientHeight).toBe(250);
    expect(container.firstElementChild.getBoundingClientRect().height).toBe(100);
    expect(container.getBoundingClientRect().top).toBeGreaterThan(window.innerHeight);
    expect(document.scrollingElement.scrollHeight).toBeGreaterThan(window.innerHeight);
  });

  // NOTE: scrollChildIntoParent implementation is debounced and has a smooth transition
  // We need to wait for the changes to be applied so to ease the test writing, we use a wrapper
  async function scrollChildIntoParentAsync(...params) {
    return new Promise((resolve) => {
      scrollChildIntoParent(...params);
      setTimeout(resolve, 750);
    });
  }

  it(
    'scrollChildIntoParent()',
    async function () {
      // This test will be a bit long because of debounce delay + smooth transition
      // => 6 calls to scrollChildIntoParentAsync
      // The old HTML page used quirks mode (body scrolled); Vitest uses standards
      // mode. Always inspect the real page scrolling root, not an inert body.
      const $body = document.scrollingElement;
      const $container = document.querySelector('.container');
      const $items = Array.from(document.querySelectorAll('.item'));

      {
        const bodyVerticalScrollPosition = $body.scrollTop;
        const containerVerticalScrollPosition = $container.scrollTop;
        // items[1] is already visible
        await scrollChildIntoParentAsync($container, $items[1]);
        // => $body vertical scroll position does not change
        expect($body.scrollTop).to.equal(bodyVerticalScrollPosition);
        // => $container vertical scroll position does not change
        expect($container.scrollTop).to.equal(containerVerticalScrollPosition);
      }

      {
        const bodyVerticalScrollPosition = $body.scrollTop;
        const containerVerticalScrollPosition = $container.scrollTop;
        // items[2] is half visible half below the $container visible area
        await scrollChildIntoParentAsync($container, $items[2]);
        // => $body vertical scroll position does not change
        expect($body.scrollTop).to.equal(bodyVerticalScrollPosition);
        // => $container vertical scroll position changes
        expect($container.scrollTop).not.to.equal(containerVerticalScrollPosition);
        // => both item and container bottom rect are aligned
        const itemRect = $items[2].getBoundingClientRect();
        const containerRect = $container.getBoundingClientRect();
        expect(itemRect.bottom).to.equal(containerRect.bottom);
      }

      {
        const bodyVerticalScrollPosition = $body.scrollTop;
        const containerVerticalScrollPosition = $container.scrollTop;
        // items[9] is 100% below the $container visible area
        await scrollChildIntoParentAsync($container, $items[9]);
        // => $body vertical scroll position does not change
        expect($body.scrollTop).to.equal(bodyVerticalScrollPosition);
        // => $container vertical scroll position changes
        expect($container.scrollTop).not.to.equal(containerVerticalScrollPosition);
        // => both item and container bottom rect are aligned
        const itemRect = $items[9].getBoundingClientRect();
        const containerRect = $container.getBoundingClientRect();
        expect(itemRect.bottom).to.equal(containerRect.bottom);
      }

      {
        const bodyVerticalScrollPosition = $body.scrollTop;
        const containerVerticalScrollPosition = $container.scrollTop;
        // items[8] is already visible
        await scrollChildIntoParentAsync($container, $items[8]);
        // => $body vertical scroll position does not change
        expect($body.scrollTop).to.equal(bodyVerticalScrollPosition);
        // => $container vertical scroll position does not change
        expect($container.scrollTop).to.equal(containerVerticalScrollPosition);
      }

      {
        const bodyVerticalScrollPosition = $body.scrollTop;
        const containerVerticalScrollPosition = $container.scrollTop;
        // items[7] is half visible half above the $container visible area
        await scrollChildIntoParentAsync($container, $items[7]);
        // => $body vertical scroll position does not change
        expect($body.scrollTop).to.equal(bodyVerticalScrollPosition);
        // => $container vertical scroll position changes
        expect($container.scrollTop).not.to.equal(containerVerticalScrollPosition);
        // => both item and container top rect are aligned
        const itemRect = $items[7].getBoundingClientRect();
        const containerRect = $container.getBoundingClientRect();
        expect(itemRect.top).to.equal(containerRect.top);
      }

      {
        const bodyVerticalScrollPosition = $body.scrollTop;
        const containerVerticalScrollPosition = $container.scrollTop;
        // items[0] is 100% above the $container visible area
        await scrollChildIntoParentAsync($container, $items[0]);
        // => $body vertical scroll position does not change
        expect($body.scrollTop).to.equal(bodyVerticalScrollPosition);
        // => $container vertical scroll position changes
        expect($container.scrollTop).not.to.equal(containerVerticalScrollPosition);
        // => both item and container top rect are aligned
        const itemRect = $items[0].getBoundingClientRect();
        const containerRect = $container.getBoundingClientRect();
        expect(itemRect.top).to.equal(containerRect.top);
      }
    },
    6 * 1000,
  );
});
