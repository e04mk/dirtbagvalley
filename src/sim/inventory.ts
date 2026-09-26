// Owning items: counts per item id, with events for the engine.

import type { GameState, SimEvent } from './types';
import { backpackItem } from './tuning';

export function itemCount(state: GameState, item: string): number {
  return state.items[item] ?? 0;
}

export function hasItem(state: GameState, item: string): boolean {
  return itemCount(state, item) > 0;
}

export function giveItem(draft: GameState, item: string, n: number, events: SimEvent[]): void {
  if (n <= 0) return;
  draft.items[item] = itemCount(draft, item) + n;
  events.push({ type: 'item_gained', item, n });
}

// Takes up to `n` of an item; you can't lose more than you have.
export function takeItem(draft: GameState, item: string, n: number, events: SimEvent[]): void {
  const taken = Math.min(n, itemCount(draft, item));
  if (taken <= 0) return;
  const left = itemCount(draft, item) - taken;
  // Remove empty entries so snapshots of the state stay tidy.
  if (left === 0) delete draft.items[item];
  else draft.items[item] = left;
  events.push({ type: 'item_lost', item, n: taken });
  if (item === backpackItem && left === 0) spillPack(draft, events);
}

// Without a backpack (sold, ripped up by a bear) the packed snacks are loose food again.
function spillPack(draft: GameState, events: SimEvent[]): void {
  for (const [packedItem, n] of Object.entries(draft.packed)) {
    delete draft.packed[packedItem];
    events.push({ type: 'unpacked', item: packedItem, n });
    giveItem(draft, packedItem, n, events);
  }
}
