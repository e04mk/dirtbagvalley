// Buying from stores and selling back to them (can returns). Prices come from src/data/stores.ts
// and are in cents; stores only trade during their hours and only where they stand.

import type { GameState, SimEvent } from './types';
import type { Store } from '../data/schema';
import { changeStat } from './stats';
import { giveItem, itemCount, takeItem } from './inventory';
import { findStore } from './lookup';
import { addTally } from './tally';

// Finds the store and checks that you are there while it is open. Emits the rejection if not.
function openStoreHere(draft: GameState, storeId: string, events: SimEvent[]): Store | undefined {
  const store = findStore(storeId);
  if (store === undefined || store.locationId !== draft.location) {
    events.push({ type: 'rejected', reason: 'not_here' });
    return undefined;
  }
  if (!store.hours.includes(draft.phase)) {
    events.push({ type: 'rejected', reason: 'closed' });
    return undefined;
  }
  return store;
}

export function buy(draft: GameState, storeId: string, itemId: string, events: SimEvent[]): void {
  const store = openStoreHere(draft, storeId, events);
  if (store === undefined) return;
  const offer = store.stock.find((line) => line.itemId === itemId);
  if (offer === undefined) {
    events.push({ type: 'rejected', reason: 'not_sold' });
    return;
  }
  if (offer.price > draft.stats.money) {
    events.push({ type: 'rejected', reason: 'no_money' });
    return;
  }
  changeStat(draft, 'money', -offer.price, events);
  giveItem(draft, itemId, 1, events);
  addTally(draft, 'cents_spent', offer.price);
}

// Sells up to `n` (you can't sell what you don't have).
export function sell(draft: GameState, storeId: string, itemId: string, n: number, events: SimEvent[]): void {
  const store = openStoreHere(draft, storeId, events);
  if (store === undefined) return;
  const wanted = (store.buys ?? []).find((line) => line.itemId === itemId);
  if (wanted === undefined) {
    events.push({ type: 'rejected', reason: 'not_wanted' });
    return;
  }
  const count = Math.min(n, itemCount(draft, itemId));
  if (count <= 0) {
    events.push({ type: 'rejected', reason: 'no_item' });
    return;
  }
  takeItem(draft, itemId, count, events);
  changeStat(draft, 'money', wanted.price * count, events);
  addTally(draft, `sold_${itemId}`, count);
}
