import { describe, expect, it } from 'vitest';
import * as search from '../src/lib/search.js';

describe('search.binary', () => {
  it('should return middle index (odd array)', () => {
    const samples = [1, 2, 3, 4, 5].map((x) => ({ x, y: 0 }));
    const res = search.binary(samples, 3);
    expect(res).toBe(2);
  });

  it('should return middle index (even array)', () => {
    const samples = [1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 0 }));
    const res = search.binary(samples, 4);
    expect(res).toBe(3);
  });

  it('should return first index', () => {
    const samples = [1, 2, 3, 4, 5, 6, 7].map((x) => ({ x, y: 0 }));
    const res = search.binary(samples, 0);
    expect(res).toBe(0);
  });

  it('should return last index', () => {
    const samples = [1, 2, 3, 4, 5, 6, 7].map((x) => ({ x, y: 0 }));
    const res = search.binary(samples, 8);
    expect(res).toBe(6);
  });

  it('should return nearest sample index', () => {
    const samples = [1, 2, 3, 4, 5, 6, 7].map((x) => ({ x, y: 0 }));
    const res = search.binary(samples, 4.1);
    expect(res).toBe(3);
  });
});

describe('search.binary on larger inputs', () => {
  function nearestByScan(samples, x) {
    let best = 0;
    samples.forEach((sample, index) => {
      if (Math.abs(sample.x - x) < Math.abs(samples[best].x - x)) {
        best = index;
      }
    });
    return best;
  }

  it('should match a linear scan for random queries', () => {
    const samples = Array.from({ length: 1001 }, (_, i) => ({ x: i * 2 + (i % 3) * 0.1, y: 0 }));
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * 2100 - 50;
      const expected = nearestByScan(samples, x);
      const actual = search.binary(samples, x);
      expect(Math.abs(samples[actual].x - x)).toBe(Math.abs(samples[expected].x - x));
    }
  });

  it('should return 0 for a single sample', () => {
    expect(search.binary([{ x: 5, y: 0 }], 3)).toBe(0);
    expect(search.binary([{ x: 5, y: 0 }], 7)).toBe(0);
  });

  it('should throw for an empty array', () => {
    expect(() => search.binary([], 1)).toThrow();
  });
});
