// Big walls on the ground: choosing the goal at the bulletin board, starting a wall (the approach),
// and bailing off it. Pitches are in wallPitch.ts, nights on the wall in bivy.ts.

import type { GameState, SimEvent } from './types';
import { findWall } from './lookup';
import { whyCantStartWall } from './wallRules';
import { leaveSnackBag } from './crags';
import { takeItem } from './inventory';
import { passPhases } from './time';
import { checkDanger } from './danger';
import { addTally } from './tally';
import { backpackItem, haulBagItem, waterItem } from './tuning';

// The goal decides the summit bonus. It can change until you start a wall.
export function setGoal(draft: GameState, wallId: string, events: SimEvent[]): void {
  const wall = findWall(wallId);
  if (wall === undefined) {
    events.push({ type: 'rejected', reason: 'no_wall' });
    return;
  }
  if (draft.climb.attemptsUsed > 0) {
    events.push({ type: 'rejected', reason: 'goal_locked' });
    return;
  }
  draft.climb.goalRouteId = wall.id;
  draft.climb.multiplier = wall.multiplier;
}

// Starts the wall this morning with today's partner, who stays until you summit or bail.
// The wall you start becomes your goal.
export function startWall(draft: GameState, wallId: string, events: SimEvent[]): void {
  const wall = findWall(wallId);
  if (wall === undefined) {
    events.push({ type: 'rejected', reason: 'no_wall' });
    return;
  }
  const reason = whyCantStartWall(draft, wall);
  if (reason !== null) {
    events.push({ type: 'rejected', reason });
    return;
  }
  // Food you don't haul up stays at the base, where the animals find it.
  leaveSnackBag(draft, events, [backpackItem, haulBagItem]);
  draft.climb.goalRouteId = wall.id;
  draft.climb.multiplier = wall.multiplier;
  draft.climb.attemptsUsed += 1;
  takeItem(draft, waterItem, wall.approachWater ?? 0, events);
  draft.wall = {
    wallId: wall.id,
    pitch: 0,
    wallDay: 1,
    partner: draft.partnerToday,
    pendingCrux: null,
    placementsLastCrux: 0,
    phaseUsed: 0,
  };
  addTally(draft, `wall_attempt_${wall.id}`, 1);
  events.push({ type: 'wall_started', wall: wall.id });
  passPhases(draft, wall.approachPhases, events);
}

// Rappel down to the start. The pitches you climbed still count for the score.
export function bail(draft: GameState, events: SimEvent[]): void {
  if (draft.wall === null) {
    events.push({ type: 'rejected', reason: 'not_on_wall' });
    return;
  }
  const { wallId, pitch } = draft.wall;
  draft.wall = null;
  addTally(draft, 'bails', 1);
  events.push({ type: 'bailed', wall: wallId, pitch });
  // Back on the ground, the place's dangers apply again (coyotes in the meadow at night).
  checkDanger(draft, events);
}
