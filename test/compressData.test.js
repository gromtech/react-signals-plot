import { assert, describe, it } from 'vitest';
import { compressData } from '../src/lib/compress.js';

function getSample(x, y) {
  return {
    x,
    y,
  };
}

describe('compressData', () => {
  it('should return compressed data', () => {
    const samples = [1, 2, 3, 4, 5].map((y, x) => getSample(x, y));
    const res = compressData(samples);
    assert.deepEqual(res, [samples[0], samples[3], samples[4]]);
  });
  it('should compressed data with equal Y values', () => {
    const samples = [1, 1, 1, 1, 1].map((y, x) => getSample(x, y));
    const res = compressData(samples);
    assert.deepEqual(res, [samples[0], samples[3], samples[4]]);
  });
});
