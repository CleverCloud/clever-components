import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CdnManager } from '../../tasks/cdn-manager.js';

/**
 * Creates a manager whose manifest lives in memory instead of a Cellar bucket.
 *
 * @param {{ semver: boolean, names: Array<string> }} options
 */
function createManager({ semver, names }) {
  const stored = { manifest: { version: 1, semver, entries: names.map((name) => ({ name })) } };
  const manager = new CdnManager({
    semver,
    getCdnEntryUrl: (name) => `https://example.com/index.html?version=${name}`,
    createCellarClient: () => ({
      sync: async () => {},
      getObject: async () => structuredClone(stored.manifest),
      putObject: async ({ body }) => {
        stored.manifest = JSON.parse(body);
      },
    }),
  });
  return { manager, getNames: () => stored.manifest.entries.map((entry) => entry.name) };
}

describe('CdnManager.publish()', () => {
  beforeEach(() => {
    vi.spyOn(CdnManager.prototype, 'assertReadyToPublish').mockReturnValue(undefined);
    vi.spyOn(CdnManager.prototype, '_fetchDescription').mockResolvedValue({ commitId: 'abc', author: 'someone' });
    return () => vi.restoreAllMocks();
  });

  it('should add the first preview', async () => {
    const { manager, getNames } = createManager({ semver: false, names: [] });
    await manager.publish('my-branch');
    expect(getNames()).toEqual(['my-branch']);
  });

  it('should add a preview next to existing ones, sorted by name without case', async () => {
    const { manager, getNames } = createManager({ semver: false, names: ['alpha', 'Charlie'] });
    await manager.publish('bravo');
    expect(getNames()).toEqual(['alpha', 'bravo', 'Charlie']);
  });

  it('should replace an existing preview', async () => {
    const { manager, getNames } = createManager({ semver: false, names: ['alpha', 'bravo'] });
    await manager.publish('bravo');
    expect(getNames()).toEqual(['alpha', 'bravo']);
  });

  it('should sort releases from the newest to the oldest', async () => {
    const { manager, getNames } = createManager({ semver: true, names: ['10.0.0', '9.0.0'] });
    await manager.publish('9.1.0');
    expect(getNames()).toEqual(['10.0.0', '9.1.0', '9.0.0']);
  });
});
