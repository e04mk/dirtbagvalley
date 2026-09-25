// Random numbers for presentation only (NPC idling, which bark, which exchange, chase
// obstacles). It uses the sim's seeded generator from src/sim/rng.ts, seeded from the run seed,
// so a seeded run looks the same every time. Never Math.random().

import { rngStateFromSeed, nextRandom } from '../sim/rng';

// A different stream from the game's own: the looks must never change the rules' dice.
const PRESENTATION_SALT = 0x9e3779b9;

let state = rngStateFromSeed(1 ^ PRESENTATION_SALT);

export function seedViewRandom(runSeed: number): void {
  state = rngStateFromSeed(runSeed ^ PRESENTATION_SALT);
}

// A number from 0 (inclusive) to 1 (exclusive).
export function viewRandom(): number {
  const step = nextRandom(state);
  state = step.next;
  return step.value;
}

export function viewRandomBetween(min: number, max: number): number {
  return min + viewRandom() * (max - min);
}
