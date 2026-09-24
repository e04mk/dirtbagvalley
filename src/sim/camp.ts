// Your campsite: the bear box, and the night raids on food you leave out. Food you carry in
// camp counts as left out (the snack bag); only the bear box keeps it safe.

import type { GameState, RaiderId, SimEvent } from './types';
import { giveItem, itemCount, takeItem } from './inventory';
import { currentArea, findItem } from './lookup';
import { applyEffect } from './effects';
import { chance, pick } from './rng';
import { addTally } from './tally';
import { tune } from './tuning';

function isFood(itemId: string): boolean {
  return findItem(itemId)?.kind === 'food';
}

function foodCarried(state: GameState): string[] {
  return Object.keys(state.items).filter(isFood);
}

// The bear box is at your camp, so you have to be there to use it.
function atCamp(draft: GameState, events: SimEvent[]): boolean {
  if (draft.location === draft.camp) return true;
  events.push({ type: 'rejected', reason: 'not_at_camp' });
  return false;
}

// Puts one food item (all of it), or all your food, into the bear box.
export function stash(draft: GameState, itemId: string | undefined, events: SimEvent[]): void {
  if (!atCamp(draft, events)) return;
  const toStash = itemId === undefined ? foodCarried(draft) : [itemId];
  if (toStash.length === 0 || toStash.some((id) => !isFood(id) || itemCount(draft, id) === 0)) {
    events.push({ type: 'rejected', reason: 'no_food' });
    return;
  }
  for (const id of toStash) {
    const n = itemCount(draft, id);
    takeItem(draft, id, n, events);
    draft.bearBox[id] = (draft.bearBox[id] ?? 0) + n;
    events.push({ type: 'stashed', item: id, n });
  }
}

// Takes one item (all of it), or everything, out of the bear box.
export function unstash(draft: GameState, itemId: string | undefined, events: SimEvent[]): void {
  if (!atCamp(draft, events)) return;
  const toTake = itemId === undefined ? Object.keys(draft.bearBox) : [itemId];
  if (toTake.length === 0 || toTake.some((id) => (draft.bearBox[id] ?? 0) === 0)) {
    events.push({ type: 'rejected', reason: 'not_in_box' });
    return;
  }
  for (const id of toTake) {
    const n = draft.bearBox[id];
    delete draft.bearBox[id];
    giveItem(draft, id, n, events);
    events.push({ type: 'unstashed', item: id, n });
  }
}

// Runs as the night ends: a night at the campsite that nobody settled (paid, or chose to squat)
// counts as squatting, so walking past the fee sign is not free. The area data names the flag and
// what an unsettled night costs.
export function chargeUnsettledNight(draft: GameState, events: SimEvent[]): void {
  const campsite = currentArea().campsite;
  if (campsite === undefined || draft.location !== draft.camp) return;
  if (draft.flags[campsite.settledFlag]) return;
  applyEffect(draft, campsite.unsettledNight, events);
}

// Runs as the night ends. If you slept in camp with food left out, chipmunks may nibble one
// item and a bear may take the lot.
export function nightRaids(draft: GameState, events: SimEvent[]): void {
  if (draft.location !== draft.camp || foodCarried(draft).length === 0) return;
  const tuning = tune(draft);
  if (chance(draft, tuning.nightChipmunkChance)) {
    raid(draft, 'chipmunk', pick(draft, foodCarried(draft)), 1, events);
  }
  if (foodCarried(draft).length > 0 && chance(draft, tuning.nightBearChance)) {
    for (const id of foodCarried(draft)) raid(draft, 'bear', id, itemCount(draft, id), events);
  }
}

function raid(draft: GameState, by: RaiderId, itemId: string, n: number, events: SimEvent[]): void {
  takeItem(draft, itemId, n, events);
  events.push({ type: 'raid', by, item: itemId, n });
  addTally(draft, `raided_by_${by}`, n);
}
