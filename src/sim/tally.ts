// Counters for the end-screen story ("Pizza slices eaten: 41"). Content supplies the text for
// each counter id; the sim only counts.

import type { GameState } from './types';

export function addTally(draft: GameState, id: string, n: number): void {
  draft.tally[id] = (draft.tally[id] ?? 0) + n;
}
