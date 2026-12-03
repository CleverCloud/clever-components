/**
 * Item heights of a list, with fast offset queries.
 *
 * Each item has a measured height, or none yet: it then counts as the current estimate, the
 * average of the measured heights. Changing the estimate is free, since the offsets are computed
 * from the sum and the count of measured heights:
 *
 *     offset(i) = measuredSum(0, i) + estimate * (i - measuredCount(0, i))
 *
 * Heights are stored per slot in a `Float32Array` (`NaN` when unmeasured), 4 bytes per item.
 * Slots are grouped in blocks of {@link BLOCK} items, whose sums and counts live in two Fenwick
 * trees. An offset query reads O(log(n / BLOCK)) tree nodes, then up to BLOCK slots.
 *
 * Items live in slots `[head, tail)`. Removing items from the front only moves `head`, so a list
 * that keeps its last items (a log tail) never shifts its slots, until a compaction amortizes it.
 */

/** Number of slots per block. A power of two. */
const BLOCK_SHIFT = 6;
const BLOCK = 1 << BLOCK_SHIFT;
const MIN_CAPACITY = 1024;
/**
 * Tolerance of offset comparisons: offsets computed along different paths can differ by rounding
 * errors, which must not move an item boundary.
 */
const EPSILON = 1e-4;

export const DEFAULT_ESTIMATE = 24;

export class HeightIndex {
  /**
   * Item count.
   *
   * @return {number}
   */
  get length() {
    return this.#tail - this.#head;
  }

  /**
   * Height of an unmeasured item: the average measured height, or the default estimate.
   *
   * @return {number}
   */
  get estimate() {
    return this.#estimate;
  }

  /**
   * Number of measured items.
   *
   * @return {number}
   */
  get measuredCount() {
    return this.#totalCount - this.#deadCount;
  }

  /**
   * Height of all items.
   *
   * @return {number}
   */
  get total() {
    return this.#prefix(this.#tail) - this.#prefix(this.#head);
  }

  /**
   * Bytes used by the index, for memory reporting.
   *
   * @return {number}
   */
  get byteLength() {
    return this.#heights.byteLength + this.#sums.byteLength + this.#counts.byteLength;
  }

  /** @type {Float32Array} */
  #heights;
  /**
   * Fenwick tree of the measured height sums of the blocks, 1-based.
   *
   * @type {Float64Array}
   */
  #sums;
  /**
   * Fenwick tree of the measured item counts of the blocks, 1-based.
   *
   * @type {Float64Array}
   */
  #counts;
  #head = 0;
  #tail = 0;
  #totalSum = 0;
  #totalCount = 0;
  /** Measured sum and count of the dead slots, before the head. */
  #deadSum = 0;
  #deadCount = 0;
  /** @type {number} */
  #defaultEstimate;
  /** @type {number} */
  #estimate;

  /** @param {number} [defaultEstimate=DEFAULT_ESTIMATE] */
  constructor(defaultEstimate = DEFAULT_ESTIMATE) {
    this.#defaultEstimate = defaultEstimate;
    this.#estimate = defaultEstimate;
    this.#heights = new Float32Array(MIN_CAPACITY).fill(Number.NaN);
    this.#sums = new Float64Array(MIN_CAPACITY / BLOCK + 1);
    this.#counts = new Float64Array(MIN_CAPACITY / BLOCK + 1);
  }

  /**
   * Measured height of an item, or `undefined`.
   *
   * @param {number} index
   * @return {number | undefined}
   */
  measured(index) {
    const height = this.#heights[this.#head + index];
    return height === undefined || Number.isNaN(height) ? undefined : height;
  }

  /**
   * Height of an item: measured, or estimated.
   *
   * @param {number} index
   * @return {number}
   */
  get(index) {
    return this.measured(index) ?? this.#estimate;
  }

  /**
   * Records the measured height of an item.
   *
   * @param {number} index
   * @param {number} height
   * @return {number} The change of the item's height, from its previous measure or the estimate.
   */
  set(index, height) {
    if (index < 0 || index >= this.length) {
      throw new RangeError(`Index ${index} out of range [0, ${this.length})`);
    }
    const slot = this.#head + index;
    // Stored as float32: keep the sums consistent with the stored values.
    const value = Math.fround(Math.max(0, height));
    const previous = this.#heights[slot] ?? Number.NaN;
    if (value === previous) {
      return 0;
    }
    const isNew = Number.isNaN(previous);
    const before = isNew ? this.#estimate : previous;
    this.#heights[slot] = value;
    this.#update(slot >> BLOCK_SHIFT, isNew ? value : value - previous, isNew ? 1 : 0);
    return value - before;
  }

  /**
   * Forgets the measured height of an item.
   *
   * @param {number} index
   */
  unset(index) {
    const slot = this.#head + index;
    const previous = this.#heights[slot] ?? Number.NaN;
    if (!Number.isNaN(previous)) {
      this.#heights[slot] = Number.NaN;
      this.#update(slot >> BLOCK_SHIFT, -previous, -1);
    }
  }

  /** Forgets all measured heights, and the estimate. */
  clear() {
    this.#heights.fill(Number.NaN);
    this.#sums.fill(0);
    this.#counts.fill(0);
    this.#totalSum = 0;
    this.#totalCount = 0;
    this.#deadSum = 0;
    this.#deadCount = 0;
    this.#estimate = this.#defaultEstimate;
  }

  /**
   * Top offset of an item, `offsetOf(length)` being the total height.
   *
   * @param {number} index
   * @return {number}
   */
  offsetOf(index) {
    const clamped = Math.min(Math.max(index, 0), this.length);
    return this.#prefix(this.#head + clamped) - this.#prefix(this.#head);
  }

  /**
   * Index of the item at an offset: the last item whose top is at or above it, clamped to the
   * items. `-1` when there is no item.
   *
   * @param {number} offset
   * @return {number}
   */
  indexAt(offset) {
    const length = this.length;
    if (length === 0) {
      return -1;
    }
    if (offset <= 0) {
      return 0;
    }
    const target = offset + this.#prefix(this.#head) + EPSILON;
    const estimate = this.#estimate;
    const sums = this.#sums;
    const counts = this.#counts;
    const blocks = sums.length - 1;

    // Binary lifting: the most full blocks whose height fits in the target.
    let block = 0;
    let sum = 0;
    let count = 0;
    for (let step = highestPowerOfTwo(blocks); step > 0; step >>= 1) {
      const next = block + step;
      if (next <= blocks) {
        const nextSum = sum + (sums[next] ?? 0);
        const nextCount = count + (counts[next] ?? 0);
        if (nextSum + estimate * (next * BLOCK - nextCount) <= target) {
          block = next;
          sum = nextSum;
          count = nextCount;
        }
      }
    }

    // Then the slots of the next block.
    let slot = block * BLOCK;
    let top = sum + estimate * (slot - count);
    const heights = this.#heights;
    const end = Math.min(slot + BLOCK, this.#tail);
    while (slot < end) {
      const stored = heights[slot] ?? Number.NaN;
      const bottom = top + (Number.isNaN(stored) ? estimate : stored);
      if (bottom > target) {
        break;
      }
      top = bottom;
      slot++;
    }
    return Math.min(Math.max(slot - this.#head, 0), length - 1);
  }

  /**
   * Appends unmeasured items.
   *
   * @param {number} count
   */
  push(count) {
    if (count <= 0) {
      return;
    }
    if (this.#tail + count > this.#heights.length) {
      const length = this.length;
      this.#relayout(length + count, length, length, count);
      return;
    }
    // Slots past the tail are always unmeasured.
    this.#tail += count;
  }

  /**
   * Removes items from the front.
   *
   * @param {number} count
   */
  shift(count) {
    const removed = Math.min(count, this.length);
    if (removed <= 0) {
      return;
    }
    const heights = this.#heights;
    const end = this.#head + removed;
    for (let slot = this.#head; slot < end; slot++) {
      const height = heights[slot] ?? Number.NaN;
      if (!Number.isNaN(height)) {
        this.#deadSum += height;
        this.#deadCount++;
      }
    }
    this.#head = end;
    this.#updateEstimate();
    if (this.#head === this.#tail) {
      // Nothing left: forget the dead slots too, but keep the estimate.
      const estimate = this.#estimate;
      this.#reset(MIN_CAPACITY);
      this.#estimate = estimate;
    } else if (this.#head >= MIN_CAPACITY && this.#head >= this.length) {
      // More dead slots than live ones: compact.
      this.#relayout(this.length, this.length, this.length, 0);
    }
  }

  /**
   * Inserts unmeasured items at the front.
   *
   * @param {number} count
   */
  unshift(count) {
    this.splice(0, 0, count);
  }

  /**
   * Removes `deleteCount` items at `start`, then inserts `insertCount` unmeasured ones there.
   *
   * @param {number} start
   * @param {number} deleteCount
   * @param {number} insertCount
   */
  splice(start, deleteCount, insertCount) {
    const length = this.length;
    const from = Math.min(Math.max(start, 0), length);
    const deleted = Math.min(Math.max(deleteCount, 0), length - from);
    const inserted = Math.max(insertCount, 0);
    if (deleted === 0 && inserted === 0) {
      return;
    }
    if (from === length && deleted === 0) {
      this.push(inserted);
      return;
    }
    if (from === 0 && inserted === 0) {
      this.shift(deleted);
      return;
    }
    // Keep the items before `from`, then a gap of `inserted`, then the items after the deletion.
    this.#relayout(length - deleted + inserted, from, from + deleted, inserted);
  }

  /** Removes all items, keeping the estimate. */
  reset(length = 0) {
    const estimate = this.#estimate;
    this.#reset(Math.max(MIN_CAPACITY, Math.ceil(length / BLOCK) * BLOCK));
    this.#tail = length;
    this.#estimate = estimate;
  }

  /** @param {number} capacity */
  #reset(capacity) {
    this.#heights = new Float32Array(capacity).fill(Number.NaN);
    this.#sums = new Float64Array(capacity / BLOCK + 1);
    this.#counts = new Float64Array(capacity / BLOCK + 1);
    this.#head = 0;
    this.#tail = 0;
    this.#totalSum = 0;
    this.#totalCount = 0;
    this.#deadSum = 0;
    this.#deadCount = 0;
    this.#estimate = this.#defaultEstimate;
  }

  /**
   * Moves the live items to slot 0, in an array sized for `length` items: items `[0, keep)` stay,
   * then come `gap` unmeasured items, then items from `resume` on. Rebuilds the trees.
   *
   * @param {number} length
   * @param {number} keep
   * @param {number} resume
   * @param {number} gap
   */
  #relayout(length, keep, resume, gap) {
    const old = this.#heights;
    const head = this.#head;
    const oldLength = this.length;
    // At least a quarter of free slots: appends and front removals then relayout every
    // `length / 4` operations or less often, an amortized O(1).
    const capacity = Math.max(MIN_CAPACITY, Math.ceil((length * 1.25) / BLOCK) * BLOCK);
    const heights = capacity === old.length ? old : new Float32Array(capacity).fill(Number.NaN);
    if (heights === old) {
      // In place. The kept items move to slot 0 first: their target ends before the source of
      // the items after the deletion (`keep <= head + resume`), which move next.
      heights.copyWithin(0, head, head + keep);
      heights.copyWithin(keep + gap, head + resume, head + oldLength);
      heights.fill(Number.NaN, keep, keep + gap);
      heights.fill(Number.NaN, length);
    } else {
      heights.set(old.subarray(head, head + keep), 0);
      heights.set(old.subarray(head + resume, head + oldLength), keep + gap);
    }
    this.#heights = heights;
    this.#head = 0;
    this.#tail = length;
    this.#rebuild();
  }

  /** Rebuilds the Fenwick trees from the slots, in O(n). */
  #rebuild() {
    const heights = this.#heights;
    const blocks = heights.length / BLOCK;
    const sums = new Float64Array(blocks + 1);
    const counts = new Float64Array(blocks + 1);
    let totalSum = 0;
    let totalCount = 0;
    for (let block = 0; block < blocks; block++) {
      let sum = 0;
      let count = 0;
      const end = (block + 1) * BLOCK;
      for (let slot = block * BLOCK; slot < end; slot++) {
        const height = heights[slot] ?? Number.NaN;
        if (!Number.isNaN(height)) {
          sum += height;
          count++;
        }
      }
      sums[block + 1] = sum;
      counts[block + 1] = count;
      totalSum += sum;
      totalCount += count;
    }
    // Linear Fenwick construction: each node adds itself to its parent.
    for (let node = 1; node <= blocks; node++) {
      const parent = node + (node & -node);
      if (parent <= blocks) {
        sums[parent] = (sums[parent] ?? 0) + (sums[node] ?? 0);
        counts[parent] = (counts[parent] ?? 0) + (counts[node] ?? 0);
      }
    }
    this.#sums = sums;
    this.#counts = counts;
    this.#totalSum = totalSum;
    this.#totalCount = totalCount;
    this.#deadSum = 0;
    this.#deadCount = 0;
    this.#updateEstimate();
  }

  /**
   * @param {number} block
   * @param {number} sumDelta
   * @param {number} countDelta
   */
  #update(block, sumDelta, countDelta) {
    const sums = this.#sums;
    const counts = this.#counts;
    const size = sums.length;
    for (let node = block + 1; node < size; node += node & -node) {
      sums[node] = (sums[node] ?? 0) + sumDelta;
      counts[node] = (counts[node] ?? 0) + countDelta;
    }
    this.#totalSum += sumDelta;
    this.#totalCount += countDelta;
    this.#updateEstimate();
  }

  #updateEstimate() {
    const count = this.#totalCount - this.#deadCount;
    this.#estimate = count === 0 ? this.#defaultEstimate : (this.#totalSum - this.#deadSum) / count;
  }

  /**
   * Height of slots `[0, slot)`.
   *
   * @param {number} slot
   * @return {number}
   */
  #prefix(slot) {
    const block = slot >> BLOCK_SHIFT;
    let sum = 0;
    let count = 0;
    for (let node = block; node > 0; node -= node & -node) {
      sum += this.#sums[node] ?? 0;
      count += this.#counts[node] ?? 0;
    }
    const heights = this.#heights;
    for (let index = block << BLOCK_SHIFT; index < slot; index++) {
      const height = heights[index] ?? Number.NaN;
      if (!Number.isNaN(height)) {
        sum += height;
        count++;
      }
    }
    return sum + this.#estimate * (slot - count);
  }
}

/**
 * @param {number} value
 * @return {number}
 */
function highestPowerOfTwo(value) {
  return value <= 0 ? 0 : 2 ** Math.floor(Math.log2(value));
}
