// The campground rules: paying for nights (with the area's night limit), what each camp costs at
// night (the cold boulders, YOSAR call-outs), squatting, and the rangers' dawn sweeps.

import type { GameState, SimEvent } from './types';
import type { Effect } from './effects';
import { applyEffect } from './effects';
import { currentArea } from './lookup';
import { isAtCamp } from './camp';
import { startChase } from './chaseStart';
import { chance } from './rng';
import { tune } from './tuning';

// Paying past the night limit is refused: the rangers stop renewing you.
export function nightLimitReached(state: GameState): boolean {
  const limit = currentArea().campsite?.nightLimit;
  return limit !== undefined && state.paidNights >= limit;
}

// Effect.setCamp: sleeping somewhere else from now on.
export function moveCamp(draft: GameState, campId: string, events: SimEvent[]): void {
  if (draft.camp === campId) return;
  draft.camp = campId;
  events.push({ type: 'camp_changed', camp: campId });
}

// Runs as the night ends, before dawn clears the today_ flags. Returns true if the night at the
// campground was unsettled (squatting), which makes a dawn sweep likelier.
export function endOfNight(draft: GameState, events: SimEvent[]): boolean {
  if (!isAtCamp(draft)) return false;
  const area = currentArea();
  const campNight: Effect | undefined = area.campNights?.[draft.camp];
  if (campNight !== undefined) applyEffect(draft, campNight, events);
  // Only the campground itself has a fee; the boulders and the YOSAR site are settled by choice.
  const campsite = area.campsite;
  if (campsite === undefined || draft.camp !== area.campLocation || draft.flags[campsite.settledFlag]) return false;
  applyEffect(draft, campsite.unsettledNight, events);
  return true;
}

// Each morning at the campground the rangers may sweep it, likelier with heat and after a
// squatted night. A sweep is a ranger chase.
export function dawnSweep(draft: GameState, squatted: boolean, events: SimEvent[]): void {
  if (!isAtCamp(draft)) return;
  const tuning = tune(draft);
  let sweepChance = tuning.dawnSweepBase + draft.stats.heat * tuning.dawnSweepPerHeat;
  if (squatted) sweepChance += tuning.dawnSweepAfterSquat;
  if (chance(draft, sweepChance)) startChase(draft, 'ranger', events);
}
