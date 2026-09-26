// Gear and junk. Ids used by the sim (start kit, shelter) must not change: see contracts 8.
// Gear warmth is protection: the sim takes it off each night's warmth loss while you own it.

import type { Item } from '../schema';

function gear(id: string, name: string, value: number, weight: number, warmth?: number): Item {
  const item: Item = { id, name, kind: 'gear', value, icon: `icon_${id}`, weight };
  if (warmth !== undefined) item.warmth = warmth;
  return item;
}

export const gearItems: Item[] = [
  // The start kit. New sticky-rubber shoes were about $110 in 1994; these are resoled twice.
  gear('climbing_shoes', 'Worn-out climbing shoes', 1500, 1.5),
  gear('chalk_bag', 'Chalk bag', 500, 0.3),
  gear('beanie', 'Beanie', 300, 0.2, 5),
  // Shelter. The cheapo bag from the Village Store is thin, but it is a bag. The real bag
  // (a synthetic mummy, about $90 in 1994) comes to the Mountain Shop in M2.
  gear('cheapo_bag', 'Village Store cheapo bag', 900, 3, 18),
  // Moth-eaten army surplus, pinned to the Camp 4 board by someone who went home. The first
  // rung on the warmth ladder: better than nothing, far from a bag.
  gear('wool_blanket', 'Army wool blanket', 250, 4, 6),
  gear('sleeping_bag', 'Sleeping bag', 4500, 4, 30),
  gear('tent', 'Dome tent', 4500, 6, 15),
  // A Petzl Zoom-style headlamp on a flat 4.5 V battery. Lets you climb crags after dark.
  gear('headlamp', 'Headlamp', 1200, 0.4),
  // Fished out of the recycling behind Degnan's. Worthless to sell, priceless for the refill trick.
  gear('old_cup', 'Dented tin cup', 25, 0.1),
  // Booty: what careless parties leave on routes.
  gear('carabiner', 'Booty carabiner', 400, 0.1),
  gear('stopper', 'Booty stopper', 500, 0.1),
  // Found loot (src/data/loot.ts), not the passing crag booty above.
  gear('stuck_nut', 'Stuck-in nut', 300, 0.1), // pried loose, sling still tied to it
  gear('lost_cam', 'Lost cam', 2800, 0.4),     // one Camalot, weathered a season on the wall
  {
    // Returnable at the Village Store recycling point for 5 cents (TASK 3.6).
    id: 'empty_can',
    name: 'Empty can',
    kind: 'junk',
    value: 5,
    icon: 'icon_empty_can',
    weight: 0.05,
  },
];
