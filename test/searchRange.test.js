import { describe, expect, it } from 'vitest';
import * as search from '../src/lib/search.js';

describe('search.range', () => {
  it('should return range in the middle', () => {
    const samples = [1, 2, 3, 4, 5].map((x) => ({ x, y: 0 }));
    const res = search.range(samples, 2, 4);
    expect(res).toEqual({ first: 1, last: 3 });
  });

  it('should return entire range', () => {
    const samples = [1, 2, 3, 4, 5].map((x) => ({ x, y: 0 }));
    const res = search.range(samples, 1.9, 4.1);
    expect(res).toEqual({ first: 0, last: 4 });
  });
});
