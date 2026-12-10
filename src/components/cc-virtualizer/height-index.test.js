import { expect } from '@open-wc/testing';
import { DEFAULT_ESTIMATE, HeightIndex } from './height-index.js';

/** Naive model: an array of heights, `undefined` when unmeasured. */
class Model {
  constructor() {
    /** @type {Array<number|undefined>} */
    this.heights = [];
  }

  get estimate() {
    const measured = /** @type {number[]} */ (this.heights.filter((height) => height !== undefined));
    return measured.length === 0
      ? DEFAULT_ESTIMATE
      : measured.reduce((sum, height) => sum + height, 0) / measured.length;
  }

  /** @param {number} index */
  offsetOf(index) {
    const estimate = this.estimate;
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += this.heights[i] ?? estimate;
    }
    return offset;
  }

  /** @param {number} offset */
  indexAt(offset) {
    if (this.heights.length === 0) {
      return -1;
    }
    const estimate = this.estimate;
    let top = 0;
    for (let i = 0; i < this.heights.length; i++) {
      top += this.heights[i] ?? estimate;
      if (top > offset) {
        return i;
      }
    }
    return this.heights.length - 1;
  }
}

/**
 * Deterministic pseudo-random numbers (mulberry32).
 *
 * @param {number} seed
 * @return {() => number}
 */
function random(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d_2b_79_f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/**
 * @param {HeightIndex} index
 * @param {Model} model
 */
function expectSame(index, model) {
  expect(index.length).to.equal(model.heights.length);
  expect(index.estimate).to.be.closeTo(model.estimate, 5e-7);
  const length = model.heights.length;
  const total = model.offsetOf(length);
  expect(index.total).to.be.closeTo(total, 5e-4);
  const indexes = [0, 1, length >> 1, length - 1, length].filter((i) => i >= 0 && i <= length);
  for (const i of indexes) {
    expect(index.offsetOf(i)).to.be.closeTo(model.offsetOf(i), 5e-4);
  }
  for (const fraction of [0, 0.1, 0.33, 0.5, 0.77, 0.999, 1.5]) {
    const offset = total * fraction + 0.01;
    expect(index.indexAt(offset)).to.equal(model.indexAt(offset));
  }
}

describe('HeightIndex', () => {
  it('uses the default estimate for unmeasured items', () => {
    const index = new HeightIndex();
    index.push(10);
    expect(index.total).to.equal(10 * DEFAULT_ESTIMATE);
    expect(index.offsetOf(3)).to.equal(3 * DEFAULT_ESTIMATE);
    expect(index.indexAt(DEFAULT_ESTIMATE * 2.5)).to.equal(2);
  });

  it('estimates unmeasured items with the average measured height', () => {
    const index = new HeightIndex();
    index.push(4);
    expect(index.set(0, 10)).to.equal(10 - DEFAULT_ESTIMATE);
    expect(index.set(1, 30)).to.equal(30 - 10);
    expect(index.estimate).to.equal(20);
    expect(index.total).to.equal(10 + 30 + 20 + 20);
    expect(index.set(1, 30)).to.equal(0);
    expect(index.set(1, 50)).to.equal(20);
    expect(index.estimate).to.equal(30);
  });

  it('returns -1 from indexAt when empty, and clamps', () => {
    const index = new HeightIndex();
    expect(index.indexAt(0)).to.equal(-1);
    index.push(3);
    expect(index.indexAt(-10)).to.equal(0);
    expect(index.indexAt(1e9)).to.equal(2);
  });

  it('keeps the offsets of the remaining items when shifting', () => {
    const index = new HeightIndex();
    index.push(100);
    for (let i = 0; i < 100; i++) {
      index.set(i, i + 1);
    }
    index.shift(10);
    expect(index.length).to.equal(90);
    expect(index.offsetOf(0)).to.equal(0);
    expect(index.offsetOf(1)).to.equal(11);
    expect(index.measured(0)).to.equal(11);
  });

  it('grows past its initial capacity', () => {
    const index = new HeightIndex();
    index.push(1000);
    index.set(999, 5);
    index.push(5000);
    expect(index.measured(999)).to.equal(5);
    index.set(5999, 7);
    expect(index.measured(5999)).to.equal(7);
    expect(index.offsetOf(6000) - index.offsetOf(5999)).to.equal(7);
  });

  it('matches a naive model under random operations', () => {
    const next = random(42);
    const index = new HeightIndex();
    const model = new Model();
    for (let step = 0; step < 2000; step++) {
      const length = model.heights.length;
      const roll = next();
      if (roll < 0.3 || length === 0) {
        const count = Math.floor(next() * 300);
        index.push(count);
        model.heights.push(...Array.from({ length: count }, () => undefined));
      } else if (roll < 0.7) {
        const i = Math.floor(next() * length);
        const height = Math.fround(Math.floor(next() * 200) / 4);
        index.set(i, height);
        model.heights[i] = height;
      } else if (roll < 0.8) {
        const count = Math.floor(next() * length * 0.3);
        index.shift(count);
        model.heights.splice(0, count);
      } else if (roll < 0.9) {
        const start = Math.floor(next() * length);
        const deleteCount = Math.floor(next() * 50);
        const insertCount = Math.floor(next() * 50);
        index.splice(start, deleteCount, insertCount);
        model.heights.splice(start, deleteCount, ...Array.from({ length: insertCount }, () => undefined));
      } else if (roll < 0.95) {
        const i = Math.floor(next() * length);
        index.unset(i);
        model.heights[i] = undefined;
      } else {
        const count = Math.floor(next() * 40);
        index.unshift(count);
        model.heights.unshift(...Array.from({ length: count }, () => undefined));
      }
      expectSame(index, model);
    }
  });

  it('stays compact while used as a sliding window', () => {
    const index = new HeightIndex();
    for (let i = 0; i < 100_000; i++) {
      index.push(1);
      index.set(index.length - 1, 20);
      if (index.length > 1000) {
        index.shift(1);
      }
    }
    expect(index.length).to.equal(1000);
    expect(index.total).to.equal(20_000);
    expect(index.byteLength).to.be.below(64 * 1024);
  });
});
