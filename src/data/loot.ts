// Things lying around to find (booty, dropped snacks, coins). Rules in src/sim/loot.ts.
// On top of the per-crag booty in crags.ts, so keep chances modest (TASK.md 9: under ~$0.40/day).
import type { LootEntry } from '../sim/types';

export const loot: LootEntry[] = [
  // Dropped on the way between places, any day, any route.
  { id: 'trail_energy_bar', where: { onTravel: true }, chance: 0.05, item: 'energy_bar', textId: 'loot_trail_energy_bar' },
  { id: 'trail_coins', where: { onTravel: true }, chance: 0.05, money: 25, textId: 'loot_trail_coins' },
  // Change left on the bar at the Mountain Room Bar.
  { id: 'lodge_coins', where: { location: 'yosemite_lodge' }, chance: 0.06, money: 35, textId: 'loot_lodge_coins' },
  // A stuck nut, worth prying loose, on top of Swan Slab's usual booty chance.
  { id: 'swan_slab_nut', where: { crag: 'swan_slab' }, chance: 0.05, item: 'stuck_nut', textId: 'loot_swan_slab_nut' },
  // Tourists at the meadow leave food behind.
  { id: 'meadow_sandwich', where: { location: 'el_cap_meadow' }, chance: 0.03, item: 'degnans_sandwich', textId: 'loot_meadow_sandwich' },
  // A forgotten cam at the base of El Cap: rare, and gone for good once found.
  { id: 'wall_lost_cam', where: { location: 'el_cap_meadow' }, chance: 0.02, item: 'lost_cam', textId: 'loot_wall_lost_cam', once: true },
];
