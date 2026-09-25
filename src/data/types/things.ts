// Things you carry and where they come from: items, stores, and threats that take them.

import type { Effect, Phase, LocationId, ItemId, GfxId } from './ids';

export interface Item {
  id: ItemId;
  name: string;
  kind: 'food' | 'water' | 'gear' | 'booze' | 'junk' | 'container';
  value: number;     // cents: what it is worth when traded or sold back
  icon: GfxId;
  weight: number;    // pounds (it is 1994 America)
  calories?: number;
  warmth?: number;
  gallons?: number;
  leftover?: ItemId; // what using it leaves you with (a beer leaves an empty can)
}

export interface Store {
  id: string;
  locationId: LocationId;
  name: string;
  stock: { itemId: ItemId; price: number; limit?: number }[]; // cents; limit = copies per restock
  buys?: { itemId: ItemId; price: number }[]; // what the store takes back, cents each
  hours: Phase[];
  restockDays?: number; // limited stock comes back after this many days
}

// Something that chases you. The engine runs the chase; the sim applies the outcome.
export interface Threat {
  id: string;           // the chase event is 'chase_<id>'
  animal?: string;      // Animal id whose sprite and call the chase uses
  difficulty: number;   // 0..1
  length: number;       // pixels of running
  startText: string;    // shown when the chase starts
  escapeText: string;
  caughtText: string;
  escapeEffect?: Effect;
  caughtEffect?: Effect;
  caughtLosesFood?: boolean; // the bear takes all the food you carry
  caughtStealsFood?: number; // a coyote takes this many food items
  sprite?: GfxId;            // chaser sprite when it isn't an animal (the ranger)
  obstacles?: GfxId[];       // optional chase-specific look
  background?: GfxId;
}
