// The outcome of a chase: the engine runs the chase scene and sends chase_result, food dropped
// on the way may distract the threat, and src/data/threats.ts decides what escaping or getting
// caught does.

import type { GameState, SimEvent } from './types';
import { applyEffect } from './effects';
import { findItem, findThreat } from './lookup';
import { itemCount, takeItem } from './inventory';
import { chance } from './rng';
import { tune } from './tuning';
import { addTally } from './tally';

// `ranAway` is what the engine's chase scene decided. Food dropped on the way is gone either way,
// but each item may make the threat stop for it, which saves a chase you lost.
export function resolveChase(draft: GameState, ranAway: boolean, droppedFood: number, events: SimEvent[]): void {
  const chase = draft.chase;
  if (chase === null) {
    events.push({ type: 'rejected', reason: 'no_chase' });
    return;
  }
  draft.chase = null;
  const dropped = dropCheapestFood(draft, droppedFood, events);
  let distracted = false;
  for (let i = 0; i < dropped && !ranAway && !distracted; i++) {
    distracted = chance(draft, tune(draft).droppedFoodDistractChance);
  }
  const success = ranAway || distracted;
  events.push({ type: 'chase_over', threat: chase.threat, success, distracted });
  const threat = findThreat(chase.threat);
  if (threat === undefined) return;

  if (success) {
    addTally(draft, `escaped_${chase.threat}`, 1);
    if (threat.escapeEffect !== undefined) applyEffect(draft, threat.escapeEffect, events);
    return;
  }
  addTally(draft, `caught_by_${chase.threat}`, 1);
  if (threat.caughtLosesFood) loseAllFood(draft, events);
  if (threat.caughtStealsFood !== undefined) dropCheapestFood(draft, threat.caughtStealsFood, events);
  if (threat.caughtEffect !== undefined) applyEffect(draft, threat.caughtEffect, events);
}

// Drops up to `n` food items, cheapest first, and returns how many were really dropped.
function dropCheapestFood(draft: GameState, n: number, events: SimEvent[]): number {
  const foodIds = Object.keys(draft.items)
    .filter((itemId) => findItem(itemId)?.kind === 'food')
    .sort((a, b) => (findItem(a)?.value ?? 0) - (findItem(b)?.value ?? 0) || a.localeCompare(b));
  let dropped = 0;
  for (const itemId of foodIds) {
    const take = Math.min(n - dropped, itemCount(draft, itemId));
    if (take <= 0) break;
    takeItem(draft, itemId, take, events);
    dropped += take;
  }
  if (dropped > 0) addTally(draft, 'food_dropped', dropped);
  return dropped;
}

// A bear that catches you gets every bit of food you carry.
function loseAllFood(draft: GameState, events: SimEvent[]): void {
  for (const itemId of Object.keys(draft.items)) {
    if (findItem(itemId)?.kind === 'food') takeItem(draft, itemId, draft.items[itemId], events);
  }
}
