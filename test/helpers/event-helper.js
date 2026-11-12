import { vi } from 'vitest';

/**
 * @import { Mock } from 'vitest'
 */

/**
 * Listens for `eventType` on `element` and records every event it receives.
 *
 * @param {EventTarget} element
 * @param {string} eventType
 * @return {Mock<(event: Event) => void>}
 */
export function createEventSpy(element, eventType) {
  const spy = vi.fn();
  element.addEventListener(eventType, spy);
  return spy;
}
