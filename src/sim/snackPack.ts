// Snacks in the backpack: packed at camp, safe from raids there and at the crag, and eaten
// anywhere with eat_carried (no time passes). Losing the backpack spills them back out.

import type { ActionOption, GameState, SimEvent } from './types';
import { giveItem, itemCount, takeItem } from './inventory';
import { findItem } from './lookup';
import { isAtCamp } from './camp';
import { eat } from './eating';
import { backpackItem, tune } from './tuning';

// Cold, light food: it needs no fire and fits in a pocket of the pack.
export function isSnack(state: GameState, itemId: string): boolean {
  const item = findItem(itemId);
  if (item === undefined || item.kind !== 'food') return false;
  return item.warmth === undefined && item.weight <= tune(state).packSnackMaxWeight;
}

export function packedCount(state: GameState): number {
  return Object.values(state.packed).reduce((total, n) => total + n, 0);
}

// Why one of `itemId` can't go into the pack right now, or null if it can.
export function whyCantPack(state: GameState, itemId: string): string | null {
  if (!isAtCamp(state)) return 'not_at_camp';
  if (itemCount(state, backpackItem) === 0) return 'no_backpack';
  if (itemCount(state, itemId) === 0) return 'no_item';
  if (!isSnack(state, itemId)) return 'not_a_snack';
  if (packedCount(state) >= tune(state).packSnackSlots) return 'pack_full';
  return null;
}

export function packSnack(draft: GameState, itemId: string, events: SimEvent[]): void {
  const reason = whyCantPack(draft, itemId);
  if (reason !== null) {
    events.push({ type: 'rejected', reason });
    return;
  }
  takeItem(draft, itemId, 1, events);
  draft.packed[itemId] = (draft.packed[itemId] ?? 0) + 1;
  events.push({ type: 'packed', item: itemId, n: 1 });
}

export function unpackSnack(draft: GameState, itemId: string, events: SimEvent[]): void {
  if (!isAtCamp(draft)) {
    events.push({ type: 'rejected', reason: 'not_at_camp' });
    return;
  }
  if (!removePacked(draft, itemId)) {
    events.push({ type: 'rejected', reason: 'not_packed' });
    return;
  }
  giveItem(draft, itemId, 1, events);
  events.push({ type: 'unpacked', item: itemId, n: 1 });
}

export function eatCarried(draft: GameState, itemId: string, events: SimEvent[]): void {
  const item = findItem(itemId);
  if (item === undefined || !removePacked(draft, itemId)) {
    events.push({ type: 'rejected', reason: 'not_packed' });
    return;
  }
  eat(draft, item, events);
}

// Takes one out of the pack; false if there is none.
function removePacked(draft: GameState, itemId: string): boolean {
  const n = draft.packed[itemId] ?? 0;
  if (n === 0) return false;
  if (n === 1) delete draft.packed[itemId];
  else draft.packed[itemId] = n - 1;
  return true;
}

// Menu lines: at camp, pack each snack you have and unpack each packed one; away from camp,
// eat each packed one.
export function snackOptions(state: GameState): ActionOption[] {
  const options: ActionOption[] = [];
  const atCamp = isAtCamp(state);
  if (atCamp && itemCount(state, backpackItem) > 0) {
    for (const itemId of Object.keys(state.items)) {
      if (!isSnack(state, itemId)) continue;
      const reason = whyCantPack(state, itemId);
      options.push({
        action: { type: 'pack_snack', item: itemId }, label: findItem(itemId)?.name ?? itemId,
        verb: 'pack', enabled: reason === null, reason: reason ?? undefined,
      });
    }
  }
  for (const itemId of Object.keys(state.packed)) {
    const label = findItem(itemId)?.name ?? itemId;
    if (atCamp) options.push({ action: { type: 'unpack_snack', item: itemId }, label, verb: 'unpack', enabled: true });
    else options.push({ action: { type: 'eat_carried', item: itemId }, label, verb: 'eat', enabled: true });
  }
  return options;
}
