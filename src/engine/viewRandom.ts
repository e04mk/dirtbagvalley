// Random numbers for presentation only (NPC idling, bark picks, chase obstacles). The game has
// no Math.random(); this is a small seeded generator so e2e runs look the same every time.

let seed = 12345;

export function seedViewRandom(value: number): void {
  seed = (value >>> 0) || 1;
}

// A number from 0 (inclusive) to 1 (exclusive). Same formula as the style demo's R().
export function viewRandom(): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

export function viewRandomBetween(min: number, max: number): number {
  return min + viewRandom() * (max - min);
}
