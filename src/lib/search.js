/**
 * Binary search for the sample nearest to x.
 * @param {{x: number, y: number}[]} samples - Series data sorted by x
 * @param {number} x - Value to search for
 * @return {number} Index of the sample nearest to x
 */
export function binary(samples, x) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new Error('Samples should be a non-empty array');
  }
  const last = samples.length - 1;
  if (x <= samples[0].x) {
    return 0;
  }
  if (x >= samples[last].x) {
    return last;
  }
  // Find the first sample with sample.x >= x (samples[0].x < x, so the result is >= 1).
  let low = 0;
  let high = last;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (samples[middle].x < x) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return x - samples[low - 1].x < samples[low].x - x ? low - 1 : low;
}

/**
 * Get indexes of the range which includes x values from x1 to x2.
 * @param {{x: number, y: number}[]} samples - Series data sorted by x
 * @param {number} x1 - Range start
 * @param {number} x2 - Range end
 * @return {{first: number, last: number}} Range
 */
export function range(samples, x1, x2) {
  let first = binary(samples, x1);
  let last = binary(samples, x2);
  if (first > 0 && samples[first].x > x1) {
    first--;
  }
  if (last < samples.length - 1 && samples[last].x < x2) {
    last++;
  }
  return { first, last };
}
