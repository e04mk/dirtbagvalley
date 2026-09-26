// What the balance bot knows about the world: where things are and what they cost, read from
// src/data so the bot keeps working when content moves a hotspot or changes a price.
import { crags, dialogues, items, locations, npcs, stores } from '../../src/data';
import type { Crag, Effect, HotspotAction, Store } from '../../src/data';
import type { GameState } from '../../src/sim/types';
import { soldSinceRestock } from '../../src/sim/shops';

export type DataAction = { locationId: string; hotspotId: string; action: HotspotAction };

// Every hotspot action in the game with a given verb (for example 'dive').
export function actionsWithVerb(verb: string): DataAction[] {
  return locations.flatMap((location) =>
    location.hotspots.flatMap((hotspot) =>
      hotspot.actions.filter((action) => action.verb === verb).map((action) => ({ locationId: location.id, hotspotId: hotspot.id, action }))));
}

export function foodItemIds(): string[] {
  return items.filter((item) => item.kind === 'food').map((item) => item.id);
}

export function caloriesOf(itemId: string): number {
  return items.find((item) => item.id === itemId)?.calories ?? 0;
}

// The cheapest food any store sells, with the store that sells it. `coldOnly` skips warm food
// (for a player who should get no warmth from eating).
export function cheapestFood(coldOnly = false): { store: Store; itemId: string; price: number } | null {
  const food = new Set(foodItemIds());
  let best: { store: Store; itemId: string; price: number } | null = null;
  for (const store of stores) {
    for (const entry of store.stock) {
      if (!food.has(entry.itemId) || (coldOnly && warmthOf(entry.itemId) > 0)) continue;
      if (best === null || entry.price < best.price) best = { store, itemId: entry.itemId, price: entry.price };
    }
  }
  return best;
}

// The store that takes this item back (can returns), if any.
export function buyerOf(itemId: string): { store: Store; price: number } | null {
  for (const store of stores) {
    const entry = (store.buys ?? []).find((bought) => bought.itemId === itemId);
    if (entry) return { store, price: entry.price };
  }
  return null;
}

export function firstCrag(): Crag {
  return crags[0];
}

// Where a crag is (its locationId; M1 crags sat in the location with the same id).
export function cragLocation(crag: Crag): string {
  return crag.locationId ?? crag.id;
}

// The cheapest store at this location selling this item, with its price.
export function offerHere(locationId: string, itemId: string): { store: Store; price: number } | null {
  let best: { store: Store; price: number } | null = null;
  for (const store of stores.filter((candidate) => candidate.locationId === locationId)) {
    const entry = store.stock.find((offer) => offer.itemId === itemId);
    if (entry && (best === null || entry.price < best.price)) best = { store, price: entry.price };
  }
  return best;
}

// Neighbours can be walked to in either direction (contracts 15), so either side's exit counts.
export function hasExit(from: string, to: string): boolean {
  const listed = (a: string, b: string) => locations.find((location) => location.id === a)?.exits.some((exit) => exit.to === b) ?? false;
  return listed(from, to) || listed(to, from);
}

export function effectOf(dataAction: DataAction): Effect {
  return dataAction.action.effect ?? {};
}

// Hotspot actions are found by what they do, not by verb or position, so the bot keeps working
// when content adds or reorders actions.
export function findActions(test: (action: HotspotAction) => boolean, locationId?: string): DataAction[] {
  return locations.filter((location) => locationId === undefined || location.id === locationId).flatMap((location) =>
    location.hotspots.flatMap((hotspot) =>
      hotspot.actions.filter(test).map((action) => ({ locationId: location.id, hotspotId: hotspot.id, action }))));
}

// A fire you can sit by in camp: an action that gives warmth; `pay` says if it may cost money.
export function fireAction(camp: string, pay: boolean): DataAction | null {
  return findActions((action) => (action.effect?.warmth ?? 0) > 0 && (pay || !action.cost?.money), camp)[0] ?? null;
}

// Paid work that costs a phase and hands over cash (posing for tips...).
export function cashJobs(): DataAction[] {
  return findActions((action) => (action.effect?.money ?? 0) > 0 && (action.cost?.phase ?? 0) > 0);
}

// The nightly camp fee: paying and squatting are the two actions that count nights.
export function feeActions(camp: string): { pay: DataAction | null; squat: DataAction | null } {
  const pay = findActions((action) => action.effect?.tally === 'nights_paid', camp)[0] ?? null;
  const squat = findActions((action) => action.effect?.tally === 'nights_squatted', camp)[0] ?? null;
  return { pay, squat };
}

// Free once-a-day deeds where you stand (no phase, no money): picking up cans, a gawker's tip,
// latching a bear box. The camp fee is not one of them.
export function freeDeeds(locationId: string): DataAction[] {
  return findActions((action) => {
    const effect = action.effect;
    if (!effect || action.cost?.phase || action.cost?.money) return false;
    if (!(action.when?.notFlag ?? '').startsWith('today_')) return false;
    if (effect.tally === 'nights_paid' || effect.tally === 'nights_squatted') return false;
    return (effect.give ?? []).length > 0 || (effect.money ?? 0) > 0 || (effect.karma ?? 0) > 0;
  }, locationId);
}

// Once-a-day tips from people standing here: each choice in their dialogue that pays money or
// karma, turned into a data action so the planner can treat it like a hotspot.
export function talkTips(locationId: string): DataAction[] {
  const tips: DataAction[] = [];
  for (const npc of npcs) {
    if (!(npc.places ?? []).some((place) => place.location === locationId)) continue;
    const dialogue = dialogues.find((candidate) => candidate.id === npc.dialogue);
    for (const node of Object.values(dialogue?.nodes ?? {})) {
      for (const choice of node.choices ?? []) {
        const effect = choice.effect;
        if (!effect || !(choice.when?.notFlag ?? '').startsWith('today_')) continue;
        if ((effect.money ?? 0) <= 0 && (effect.karma ?? 0) <= 0) continue;
        const place = npc.places!.find((candidate) => candidate.location === locationId);
        const when = { ...(place?.when ?? {}), ...choice.when };
        tips.push({ locationId, hotspotId: npc.id, action: { verb: 'talk', label: choice.text, effect, when } });
      }
    }
  }
  return tips;
}

// Stores here that buy something you carry (cans at the recycling point, booty on the board).
export function sellOffers(locationId: string): { storeId: string; itemId: string; hours: Store['hours'] }[] {
  return stores.filter((store) => store.locationId === locationId).flatMap((store) =>
    (store.buys ?? []).map((entry) => ({ storeId: store.id, itemId: entry.itemId, hours: store.hours })));
}

// Jobs paid in food, not cash (hauling Degnan's trash for a sandwich).
export function foodJobs(): DataAction[] {
  const food = new Set(foodItemIds());
  return findActions((action) => (action.cost?.phase ?? 0) > 0 && !action.effect?.money
    && (action.effect?.give ?? []).some((entry) => food.has(entry.item)) && action.verb !== 'dive');
}

// Gear with warmth that some store sells, warmest first (the sleeping bag, then the tent).
export function warmGearForSale(): { store: Store; itemId: string; price: number; warmth: number }[] {
  const offers: { store: Store; itemId: string; price: number; warmth: number }[] = [];
  for (const store of stores) {
    for (const entry of store.stock) {
      const item = items.find((candidate) => candidate.id === entry.itemId);
      if (item?.kind === 'gear' && (item.warmth ?? 0) > 0) offers.push({ store, itemId: entry.itemId, price: entry.price, warmth: item.warmth ?? 0 });
    }
  }
  return offers.sort((a, b) => b.warmth - a.warmth);
}

// What food is worth, priced by its calories at the cheapest food's rate (found food has no
// shop value, but a bagel from the dumpster still saves you buying ramen).
export function foodValueOf(itemId: string): number {
  const cheapest = cheapestFood();
  if (!cheapest) return 0;
  const centsPerCalorie = cheapest.price / Math.max(1, caloriesOf(cheapest.itemId));
  return Math.round(caloriesOf(itemId) * centsPerCalorie);
}

// How warm a food or drink makes you (items' `warmth`, 0 for cold food).
export function warmthOf(itemId: string): number {
  return items.find((item) => item.id === itemId)?.warmth ?? 0;
}

// The cheapest store anywhere selling this item right now (skips a limited line that's sold out
// since the last restock), for gear that isn't sold at the places the bot already visits (M3
// big-wall gear at the Mountain Shop). Unlike `offerHere`, this may be far from `state.location`.
export function offerAnywhere(state: GameState, itemId: string): { store: Store; price: number } | null {
  let best: { store: Store; price: number } | null = null;
  for (const store of stores) {
    const entry = store.stock.find((line) => line.itemId === itemId);
    if (!entry) continue;
    if (entry.limit !== undefined && soldSinceRestock(state, store.id, itemId) >= entry.limit) continue;
    if (best === null || entry.price < best.price) best = { store, price: entry.price };
  }
  return best;
}

// The warm food with the most warmth per cent sold at this location.
export function bestWarmFood(locationId: string): { store: Store; itemId: string; price: number } | null {
  const food = new Set(foodItemIds());
  let best: { store: Store; itemId: string; price: number } | null = null;
  for (const store of stores.filter((candidate) => candidate.locationId === locationId)) {
    for (const entry of store.stock) {
      if (!food.has(entry.itemId) || warmthOf(entry.itemId) <= 0) continue;
      if (best === null || warmthOf(entry.itemId) / entry.price > warmthOf(best.itemId) / best.price) {
        best = { store, itemId: entry.itemId, price: entry.price };
      }
    }
  }
  return best;
}
