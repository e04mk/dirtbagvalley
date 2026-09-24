// Changing player stats: every change goes through here so values stay inside their ranges
// (statRanges in tuning.ts) and the engine gets a 'stat_changed' event for each one.

import type { GameState, SimEvent, StatName } from './types';
import { statRanges } from './tuning';

// Keeps a value inside the stat's allowed range.
export function clampStat(stat: StatName, value: number): number {
  const range: { min: number; max?: number } = statRanges[stat];
  let clamped = Math.max(range.min, value);
  if (range.max !== undefined) clamped = Math.min(range.max, clamped);
  return clamped;
}

// Sets a stat to an exact value (clamped). Emits an event only if it actually changed.
export function setStat(draft: GameState, stat: StatName, value: number, events: SimEvent[]): void {
  const from = draft.stats[stat];
  const to = clampStat(stat, value);
  if (to === from) return;
  draft.stats[stat] = to;
  events.push({ type: 'stat_changed', stat, from, to });
}

// Adds a delta to a stat (clamped).
export function changeStat(draft: GameState, stat: StatName, delta: number, events: SimEvent[]): void {
  setStat(draft, stat, draft.stats[stat] + delta, events);
}
