// Loot: small seeded chances to find things (a stuck nut after a send, coins on the trail).
// What can be found where is data (src/data/loot.ts); the rolls go through rng.ts.

import type { GameState, LootEntry, SimEvent } from './types';
import { changeStat } from './stats';
import { giveItem } from './inventory';
import { lootEntries } from './lookup';
import { chance } from './rng';
import { addTally } from './tally';
import { dailyFlagPrefix, tune } from './tuning';

// After a send at a crag.
export function lootAfterSend(draft: GameState, cragId: string, events: SimEvent[]): void {
  rollAll(draft, lootEntries().filter((entry) => entry.where.crag === cragId), events);
}

// On map travel: the trail finds, then whatever lies at the place you arrive.
export function lootOnTravel(draft: GameState, to: string, events: SimEvent[]): void {
  const onTrail = lootEntries().filter((entry) =>
    entry.where.onTravel === true && (entry.where.location === undefined || entry.where.location === to));
  rollAll(draft, onTrail, events);
  lootOnArrival(draft, to, events);
}

// Arriving at a location, by walking or by the map.
export function lootOnArrival(draft: GameState, at: string, events: SimEvent[]): void {
  const here = lootEntries().filter((entry) =>
    entry.where.location === at && entry.where.onTravel !== true && entry.where.crag === undefined);
  rollAll(draft, here, events);
}

function rollAll(draft: GameState, entries: LootEntry[], events: SimEvent[]): void {
  for (const entry of entries) rollOne(draft, entry, events);
}

// Each entry gets one roll a day (a daily flag, cleared at dawn), and a `once` entry is gone
// for the rest of the run after it is found.
function rollOne(draft: GameState, entry: LootEntry, events: SimEvent[]): void {
  const rolledFlag = `${dailyFlagPrefix}loot_${entry.id}`;
  const foundFlag = `loot_found_${entry.id}`;
  if (draft.flags[rolledFlag] === true) return;
  if (entry.once === true && draft.flags[foundFlag] === true) return;
  draft.flags[rolledFlag] = true;
  if (!chance(draft, entry.chance * tune(draft).lootChanceFactor)) return;
  draft.flags[foundFlag] = true;
  if (entry.item !== undefined) giveItem(draft, entry.item, 1, events);
  if (entry.money !== undefined) changeStat(draft, 'money', entry.money, events);
  events.push({ type: 'found', item: entry.item, money: entry.money, textId: entry.textId });
  addTally(draft, 'loot_found', 1);
}
