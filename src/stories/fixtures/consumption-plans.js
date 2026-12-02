/**
 * @import { PricingProductConsumptionStateLoaded } from '../../components/cc-pricing-product-consumption/cc-pricing-product-consumption.types.js'
 */

const THIRTY_DAYS_IN_HOURS = 24 * 30;
const ONE_GIGABYTE = 1e9;

/** @type {Omit<PricingProductConsumptionStateLoaded, 'type'>} */
export const baseCellar = {
  name: 'Cellar',
  sections: [
    {
      type: 'storage',
      service: 'cellar.storage',
      intervals: [
        {
          minRange: 0,
          maxRange: 100 * 1e6,
          price: (0 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 100 * 1e6,
          maxRange: 1e12,
          price: (0.00002844444444444444 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 1e12,
          maxRange: 25 * 1e12,
          price: (0.00002133333333333333 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 25 * 1e12,
          price: (0.00001422222222222222 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
      ],
    },
    {
      type: 'outbound-traffic',
      service: 'cellar.outbound',
      intervals: [
        {
          minRange: 0,
          maxRange: 10 * 1e12,
          price: 0.09 / ONE_GIGABYTE,
        },
        {
          minRange: 10 * 1e12,
          price: 0.07 / ONE_GIGABYTE,
        },
      ],
    },
  ],
};

/** @type {Omit<PricingProductConsumptionStateLoaded, 'type'>} */
export const baseFsBucket = {
  name: 'FS Bucket',
  sections: [
    {
      type: 'storage',
      service: 'fsbucket.storage',
      intervals: [
        {
          minRange: 0,
          maxRange: 100 * 1e6,
          price: (0 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 100 * 1e6,
          price: (0.0020833333333333333 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
      ],
    },
  ],
};

/** @type {Omit<PricingProductConsumptionStateLoaded, 'type'>} */
export const basePulsar = {
  name: 'Pulsar',
  sections: [
    {
      type: 'inbound-traffic',
      service: 'pulsar.throughput.in',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          maxRange: 512000000,
          price: 0,
        },
        {
          minRange: 512000000,
          maxRange: 100000000000,
          price: 0.8 / ONE_GIGABYTE,
        },
        {
          minRange: 100000000000,
          maxRange: 500000000000,
          price: 0.5 / ONE_GIGABYTE,
        },
        {
          minRange: 500000000000,
          maxRange: 5000000000000,
          price: 0.4 / ONE_GIGABYTE,
        },
        {
          minRange: 5000000000000,
          maxRange: null,
          price: 0.3 / ONE_GIGABYTE,
        },
      ],
    },
    {
      type: 'outbound-traffic',
      service: 'pulsar.throughput.out',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          maxRange: 512000000,
          price: 0,
        },
        {
          minRange: 512000000,
          maxRange: 100000000000,
          price: 0.8 / ONE_GIGABYTE,
        },
        {
          minRange: 100000000000,
          maxRange: 500000000000,
          price: 0.5 / ONE_GIGABYTE,
        },
        {
          minRange: 500000000000,
          maxRange: 5000000000000,
          price: 0.4 / ONE_GIGABYTE,
        },
        {
          minRange: 5000000000000,
          maxRange: null,
          price: 0.3 / ONE_GIGABYTE,
        },
      ],
    },
    {
      type: 'hot-storage',
      service: 'pulsar.storage.hot',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          maxRange: 256000000,
          price: 0,
        },
        {
          minRange: 256000000,
          maxRange: 50000000000,
          price: (0.00027777777 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 50000000000,
          maxRange: 250000000000,
          price: (0.00020833333 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 250000000000,
          maxRange: 1000000000000,
          price: (0.00016666666 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 1000000000000,
          maxRange: null,
          price: (0.00013888888 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
      ],
    },
    {
      type: 'cold-storage',
      service: 'pulsar.storage.cold',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          maxRange: null,
          price: (0.00002083333 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
      ],
    },
  ],
};

/** @type {Omit<PricingProductConsumptionStateLoaded, 'type'>} */
export const baseHeptapod = {
  name: 'Heptapod',
  sections: [
    {
      type: 'storage',
      service: 'heptapod.storage',
      intervals: [
        {
          minRange: 0,
          maxRange: 1 * 1e9,
          price: (0 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 1 * 1e9,
          price: (0.00002777777777777778 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
      ],
    },
    {
      type: 'private-users',
      service: 'heptapod.private_active_users',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          price: 7,
        },
      ],
    },
    {
      type: 'public-users',
      service: 'heptapod.public_active_users',
      progressive: true,
      secability: 100,
      intervals: [
        {
          minRange: 0,
          maxRange: 101,
          price: 0,
        },
        {
          minRange: 101,
          price: 0.07,
        },
      ],
    },
  ],
};

/** @type {Omit<PricingProductConsumptionStateLoaded, 'type'>} */
export const baseMateriaTs = {
  name: 'Materia TS',
  sections: [
    {
      type: 'materia-hot-storage',
      service: 'materiats.storage.hot',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          maxRange: 1 * 1e9,
          price: (0 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 1 * 1e9,
          maxRange: 250 * 1e9,
          price: (0.00125 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 250 * 1e9,
          maxRange: 1024 * 1e9,
          price: (0.0009722222222222222 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
        {
          minRange: 1024 * 1e9,
          maxRange: null,
          price: (0.0006944444444444445 * THIRTY_DAYS_IN_HOURS) / ONE_GIGABYTE,
        },
      ],
    },
    {
      type: 'series',
      service: 'materiats.series',
      progressive: true,
      intervals: [
        {
          minRange: 0,
          maxRange: 100,
          price: 0,
        },
        {
          minRange: 100,
          maxRange: 100_000,
          price: 0.002,
        },
        {
          minRange: 100_000,
          maxRange: 1_000_000,
          price: 0.001,
        },
        {
          minRange: 1_000_000,
          maxRange: 10_000_000,
          price: 0.0005,
        },
        {
          minRange: 10_000_000,
          maxRange: null,
          price: 0.00025,
        },
      ],
    },
  ],
};
