// A tiny seeded random generator for the art pipeline, so every build draws the same pixels.

export type Random = () => number;

/** Linear congruential generator: returns numbers in [0, 1). The same seed gives the same art. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** A whole number from 0 up to (but not including) `below`. */
export function randomInt(random: Random, below: number): number {
  return Math.floor(random() * below);
}
