// The seeded random number generator (mulberry32). Its whole state is one number kept in
// GameState.rng, so the same seed and the same actions always give the same run.

import type { GameState } from './types';

// Turns any seed into a valid 32-bit starting state.
export function rngStateFromSeed(seed: number): number {
  return seed >>> 0;
}

// One mulberry32 step: returns a number in [0, 1) and the next state.
// The bit-mixing lines are the standard algorithm; they don't need to be understood to use it.
export function nextRandom(rngState: number): { value: number; next: number } {
  const next = (rngState + 0x6d2b79f5) >>> 0;
  let mixed = next;
  mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
  const value = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  return { value, next };
}

// A random number in [0, 1) that advances the RNG stored in `draft`.
// Only call it on a copy of the state (see apply() in index.ts).
export function random(draft: GameState): number {
  const step = nextRandom(draft.rng);
  draft.rng = step.next;
  return step.value;
}

// A whole number from `min` to `max`, both included.
export function randomInt(draft: GameState, min: number, max: number): number {
  return min + Math.floor(random(draft) * (max - min + 1));
}

// True with the given probability (0 to 1).
export function chance(draft: GameState, probability: number): boolean {
  return random(draft) < probability;
}

// One element of a non-empty list.
export function pick<T>(draft: GameState, list: readonly T[]): T {
  return list[randomInt(draft, 0, list.length - 1)];
}
