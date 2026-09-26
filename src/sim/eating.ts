// use_item: eating and drinking from the pack. Food takes hunger down by its calories, booze
// warms you tonight and costs you tomorrow, and anything with warmth warms you as you eat it.

import type { GameState, SimEvent } from './types';
import type { Item } from '../data/schema';
import { changeStat } from './stats';
import { giveItem, hasItem, takeItem } from './inventory';
import { findItem } from './lookup';
import { addTally } from './tally';
import { tune } from './tuning';

export function useItem(draft: GameState, itemId: string, events: SimEvent[]): void {
  const item = findItem(itemId);
  if (item === undefined || !hasItem(draft, itemId)) {
    events.push({ type: 'rejected', reason: 'no_item' });
    return;
  }
  // Gear is worn just by owning it, and water is saved for the walls.
  if (item.kind !== 'food' && item.kind !== 'booze') {
    events.push({ type: 'rejected', reason: 'cant_use' });
    return;
  }
  takeItem(draft, itemId, 1, events);
  eat(draft, item, events);
}

// What eating or drinking one of `item` does to you. The caller has already taken it away.
export function eat(draft: GameState, item: Item, events: SimEvent[]): void {
  const itemId = item.id;
  const tuning = tune(draft);
  const hungerDrop = Math.round((item.calories ?? 0) * tuning.hungerPerCalorie);
  if (hungerDrop > 0) changeStat(draft, 'hunger', -hungerDrop, events);
  if (item.warmth !== undefined) changeStat(draft, 'warmth', item.warmth, events);
  if (item.kind === 'booze') changeStat(draft, 'hangover', tuning.boozeHangover, events);
  // A beer leaves an empty can, a sandwich leaves nothing.
  if (item.leftover !== undefined) giveItem(draft, item.leftover, 1, events);
  addTally(draft, item.kind === 'booze' ? `drunk_${itemId}` : `eaten_${itemId}`, 1);
}
