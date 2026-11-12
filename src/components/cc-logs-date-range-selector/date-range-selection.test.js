import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dateRangeSelectionToDateRange } from './date-range-selection.js';

describe('date-range-selection', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2024-10-17T16:00:00.000Z'));
  });

  afterEach(() => vi.useRealTimers());

  it('should generate a live range', () => {
    expect(dateRangeSelectionToDateRange({ type: 'live' })).to.deep.equal({
      since: '2024-10-17T15:50:00.000Z',
    });
  });

  it('should generate a today range', () => {
    expect(dateRangeSelectionToDateRange({ type: 'preset', preset: 'today' })).to.deep.equal({
      since: '2024-10-17T00:00:00.000Z',
      until: '2024-10-17T16:00:00.000Z',
    });
  });

  it('should generate a yesterday range', () => {
    expect(dateRangeSelectionToDateRange({ type: 'preset', preset: 'yesterday' })).to.deep.equal({
      since: '2024-10-16T00:00:00.000Z',
      until: '2024-10-16T23:59:59.999Z',
    });
  });

  it('should generate a lastHour range', () => {
    expect(dateRangeSelectionToDateRange({ type: 'preset', preset: 'lastHour' })).to.deep.equal({
      since: '2024-10-17T15:00:00.000Z',
      until: '2024-10-17T16:00:00.000Z',
    });
  });

  it('should generate a last4Hours range', () => {
    expect(dateRangeSelectionToDateRange({ type: 'preset', preset: 'last4Hours' })).to.deep.equal({
      since: '2024-10-17T12:00:00.000Z',
      until: '2024-10-17T16:00:00.000Z',
    });
  });

  it('should generate a last7Days range', () => {
    expect(dateRangeSelectionToDateRange({ type: 'preset', preset: 'last7Days' })).to.deep.equal({
      since: '2024-10-10T00:00:00.000Z',
      until: '2024-10-17T16:00:00.000Z',
    });
  });

  it('should generate a custom range', () => {
    expect(
      dateRangeSelectionToDateRange({
        type: 'custom',
        since: '2024-10-10T00:00:00.000Z',
        until: '2024-10-17T16:00:00.000Z',
      }),
    ).to.deep.equal({
      since: '2024-10-10T00:00:00.000Z',
      until: '2024-10-17T16:00:00.000Z',
    });
  });
});
