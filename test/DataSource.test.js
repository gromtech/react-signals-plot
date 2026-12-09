import { describe, expect, it } from 'vitest';
import DataSource from '../src/DataSource.js';

const series = (size) => Array.from({ length: size }, (_, x) => ({ x, y: Math.sin(x) }));

describe('DataSource', () => {
  it('should compute the extent', () => {
    const ds = new DataSource(
      [
        { x: 1, y: 5 },
        { x: 2, y: -3 },
        { x: 4, y: 7 },
      ],
      100,
    );
    expect(ds.getExtent()).toEqual({ x: [1, 4], y: [-3, 7] });
  });

  it('should return raw samples when the range fits the limit', () => {
    const ds = new DataSource(series(1000), 100);
    expect(ds.getData(10, 50)).toHaveLength(41);
  });

  it('should return compressed samples for a range from 0', () => {
    const ds = new DataSource(series(10000), 100);
    const data = ds.getData(0, 9999);
    expect(data.length).toBeLessThan(10000);
    expect(data[0].x).toBe(0);
    expect(data[data.length - 1].x).toBe(9999);
  });

  it('should handle empty and single-sample series', () => {
    expect(new DataSource([], 100).getData(0, 1)).toEqual([]);
    expect(new DataSource([{ x: 5, y: 1 }], 100).getData(5, 5)).toEqual([{ x: 5, y: 1 }]);
  });
});
