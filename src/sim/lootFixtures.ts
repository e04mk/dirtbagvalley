// Made-up loot for the loot tests, so they don't change when content tunes src/data/loot.ts.

import type { LootEntry } from './types';

export const testLoot: LootEntry[] = [
  { id: 'slab_nut', where: { crag: 'swan_slab' }, chance: 1, item: 'granola_bar', textId: 'found_test_nut' },
  { id: 'trail_coins', where: { onTravel: true }, chance: 1, money: 25, textId: 'found_test_coins' },
  { id: 'lost_cam', where: { location: 'el_cap_meadow' }, chance: 1, item: 'granola_bar', textId: 'found_test_cam', once: true },
  { id: 'never', where: { onTravel: true }, chance: 0, money: 1000, textId: 'found_test_never' },
];
