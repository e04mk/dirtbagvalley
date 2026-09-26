// A night on the wall: you and the partner eat and drink a day of supplies, the ledge (or a
// portaledge) and a storm fly soften the cold, and the next wall day starts at dawn.

import type { GameState, SimEvent } from './types';
import { findNpc, findWall } from './lookup';
import { changeStat } from './stats';
import { itemCount, takeItem } from './inventory';
import { gearWarmth, passUntilMorning } from './time';
import { canBivyHere, hasPortaledge } from './wallRules';
import { addTally } from './tally';
import { peoplePerWallTeam, stormFlyItem, tune, wallFoodItem, waterItem } from './tuning';

// How much warmth tonight on the wall costs.
export function bivyWarmthLoss(state: GameState, onLedge: boolean): number {
  const tuning = tune(state);
  let ledgeWarmth = 0;
  if (hasPortaledge(state)) ledgeWarmth = tuning.portaledgeWarmth;
  else if (onLedge) ledgeWarmth = tuning.bivyLedgeWarmth;
  const gearLoss = Math.max(tuning.nightWarmthLossMin, tuning.nightWarmthLossBase - gearWarmth(state) - ledgeWarmth);
  let weatherLoss = 0;
  if (state.weather.today === 'storm') {
    const flyFactor = itemCount(state, stormFlyItem) > 0 ? tuning.stormFlyFactor : 1;
    weatherLoss = Math.round(tuning.stormNightExtra * flyFactor);
  } else if (state.weather.today === 'cold_snap') {
    weatherLoss = tuning.coldSnapNightExtra;
  }
  return gearLoss + weatherLoss;
}

export function bivy(draft: GameState, events: SimEvent[]): void {
  const climb = draft.wall;
  const wall = climb === null ? undefined : findWall(climb.wallId);
  if (climb === null || wall === undefined) {
    events.push({ type: 'rejected', reason: 'not_on_wall' });
    return;
  }
  if (draft.phase !== 'evening' && draft.phase !== 'night') {
    events.push({ type: 'rejected', reason: 'not_tired' });
    return;
  }
  if (!canBivyHere(draft, wall, climb.pitch)) {
    events.push({ type: 'rejected', reason: 'no_ledge' });
    return;
  }
  const tuning = tune(draft);
  const food = eatSupply(draft, wallFoodItem, events);
  const water = eatSupply(draft, waterItem, events);
  // You eat your share first; a short bag leaves the partner hungry, and they eat into yours.
  if (food.ate > 0) changeStat(draft, 'hunger', -tuning.bivyFoodHunger, events);
  changeStat(draft, 'hunger', food.missing * tuning.bivyMissingFoodHunger, events);
  changeStat(draft, 'warmth', -water.missing * tuning.bivyMissingWaterWarmth, events);

  // A partner who makes you haul (Big Walt) wants it again every wall day.
  const partnerDemand = climb.partner === null ? undefined : findNpc(climb.partner)?.partner?.demand;
  changeStat(draft, 'hunger', partnerDemand?.hunger ?? 0, events);

  const onLedge = climb.pitch === 0 || wall.pitches[climb.pitch - 1].ledge === 'bivy';
  const warmthLost = bivyWarmthLoss(draft, onLedge);
  changeStat(draft, 'warmth', -warmthLost, events);
  events.push({
    type: 'bivy',
    warmthLost,
    ate: { food: food.ate, water: water.ate },
    missing: { food: food.missing, water: water.missing },
  });
  addTally(draft, 'bivies', 1);
  climb.wallDay += 1;
  climb.phaseUsed = 0;
  // The bivy's cold replaces the normal night cost.
  passUntilMorning(draft, events, false);
}

// One day of a supply for the team; returns how many were eaten and how many were missing.
function eatSupply(draft: GameState, itemId: string, events: SimEvent[]): { ate: number; missing: number } {
  const ate = Math.min(peoplePerWallTeam, itemCount(draft, itemId));
  takeItem(draft, itemId, ate, events);
  return { ate, missing: peoplePerWallTeam - ate };
}
