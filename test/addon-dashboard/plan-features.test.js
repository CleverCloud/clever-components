import { expect } from '@open-wc/testing';
import { formatPlanFeatures } from '../../src/lib/addon-dashboard/plan-features.js';
import { addTranslations, setLanguage } from '../../src/lib/i18n/i18n.js';
import * as fr from '../../src/translations/translations.fr.js';

describe('formatPlanFeatures', () => {
  it('keeps the plan as a labeled feature even when it is the only one', () => {
    expect(formatPlanFeatures('BETA')).to.deep.equal([{ label: 'Plan', value: 'BETA' }]);
  });

  it('treats zero CPU and memory allocations as shared without hiding other zero values', () => {
    expect(
      formatPlanFeatures('XS', [
        { code: 'cpu', type: 'number', value: '0' },
        { code: 'memory', type: 'bytes', value: '0' },
        { code: 'connection-limit', type: 'number', value: '0' },
        { code: 'disk-size', type: 'bytes', value: '0' },
      ]),
    ).to.deep.equal([
      { label: 'Plan', value: 'XS' },
      { label: 'vCPUs', value: 'Shared' },
      { label: 'RAM', value: 'Shared' },
      { label: 'Connection limit', value: '0' },
      { label: 'Disk size', value: '0 B' },
    ]);
  });

  it('marks shared runtime CPUs in the plain text value', () => {
    const features = [
      { code: 'cpu', type: 'number-cpu-runtime', value: { cpu: 0.5, shared: true, nice: 1 } },
      { code: 'cpu', type: 'number-cpu-runtime', value: { cpu: 1, shared: false, nice: 0 } },
    ];
    expect(formatPlanFeatures('S', features).map(({ value }) => value)).to.deep.equal(['S', '0.5*', '1']);
  });

  it('uses the current language for labels and values', () => {
    const features = [
      { code: 'max-db-size', type: 'bytes', value: '1073741824' },
      { code: 'cpu', type: 'number', value: '0.5' },
      { code: 'encryption-at-rest', type: 'boolean', value: 'false' },
    ];
    expect(formatPlanFeatures('S', features)).to.deep.equal([
      { label: 'Plan', value: 'S' },
      { label: 'Max DB size', value: '1 GiB' },
      { label: 'vCPUs', value: '0.5' },
      { label: 'Encryption at rest', value: 'No' },
    ]);

    addTranslations(fr.lang, fr.translations);
    setLanguage(fr.lang);
    try {
      expect(formatPlanFeatures('S', features)).to.deep.equal([
        { label: 'Plan', value: 'S' },
        { label: 'Taille BDD max', value: '1\u202fGio' },
        { label: 'vCPUs', value: '0,5' },
        { label: 'Chiffrement au repos', value: 'Non' },
      ]);
    } finally {
      setLanguage('en');
    }
  });
});
