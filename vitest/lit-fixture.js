import { html, render } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { afterEach } from 'vitest';

const containers = new Set();

/**
 * Minimal browser fixture: renders into the document and unmounts after each test.
 * Awaits the first element's Lit update, or a browser frame for plain DOM fixtures.
 * Strings are trusted test markup, not user-provided content.
 */
export async function fixture(template) {
  const container = document.createElement('div');
  containers.add(container);
  document.body.append(container);
  render(typeof template === 'string' ? html`${unsafeHTML(template)}` : template, container);
  const element = container.firstElementChild;
  if (element.updateComplete != null) {
    await element.updateComplete;
  } else {
    await nextFrame();
  }
  return element;
}

/** Register a test-only custom element without colliding across files or reruns. */
export function defineCE(elementClass) {
  const tagName = `test-element-${crypto.randomUUID()}`;
  customElements.define(tagName, elementClass);
  return tagName;
}

/** Wait for real layout/slot/event work scheduled on the next browser frame. */
export function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

afterEach(() => {
  for (const container of containers) {
    render(null, container);
    container.remove();
  }
  containers.clear();
});
