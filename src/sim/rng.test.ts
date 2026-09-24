// Unit tests for the seeded RNG.

import { describe, expect, it } from 'vitest';
import { nextRandom, rngStateFromSeed } from './rng';

describe('rng', () => {
  it('gives the same sequence for the same seed and stays in [0, 1)', () => {
    const run = (seed: number): number[] => {
      let rngState = rngStateFromSeed(seed);
      const values: number[] = [];
      for (let i = 0; i < 1000; i++) {
        const step = nextRandom(rngState);
        values.push(step.value);
        rngState = step.next;
      }
      return values;
    };
    const first = run(123);
    expect(run(123)).toEqual(first);
    expect(run(124)).not.toEqual(first);
    for (const value of first) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
