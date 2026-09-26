// Things you eat and drink, with 1994 Valley prices in mind. `value` is trade value in cents,
// weight is in pounds. Store prices are in stores.ts.

import type { Item } from '../schema';

// A short helper so each food reads as one line of facts.
function food(id: string, name: string, value: number, weight: number, calories: number, warmth?: number): Item {
  const item: Item = { id, name, kind: 'food', value, icon: `icon_${id}`, weight, calories };
  if (warmth !== undefined) item.warmth = warmth;
  return item;
}

export const foodItems: Item[] = [
  // Hot food and drink warm you (cooked on the fire); cold food gives no warmth.
  food('top_ramen', 'Top Ramen', 35, 0.2, 380, 10),  // the dirtbag caviar, hot
  food('pizza_slice', 'Leftover pizza slice', 0, 0.3, 300), // cold, and breakfast is saved
  food('day_old_bagel', 'Day-old bagel', 0, 0.3, 250),
  food('canned_beans', 'Can of beans', 89, 1, 400, 4), // heated in the can
  food('granola_bar', 'Granola bar', 60, 0.1, 200),
  food('energy_bar', 'Energy bar', 75, 0.1, 230), // PowerBar-style, about a buck new in '94
  food('pizza_hot', 'Hot pizza slice', 225, 0.3, 300, 4), // from the Pizza Deck oven
  food('degnans_sandwich', "Degnan's sandwich", 450, 0.6, 650),
  food('coffee', 'Cup of coffee', 95, 0.5, 5, 8),
  food('degnans_soup', "Degnan's soup of the day", 225, 0.8, 250, 8), // clam chowder, mostly
  food('hot_cocoa', 'Hot cocoa packet', 45, 0.1, 110, 8), // Swiss Miss-style, in hot water
  // One person-day of food on a wall: dense, packable, doesn't need a stove. water_jug (below)
  // counts as one person-day of water up there (contracts M3).
  food('wall_food', 'Wall food bag', 300, 2.5, 2200),
  {
    // A gallon of drinking water. The jug stays useful as a water container.
    id: 'water_jug',
    name: 'Gallon water jug',
    kind: 'water',
    value: 129,
    icon: 'icon_water_jug',
    weight: 8.3,
    gallons: 1,
  },
  {
    // Cheap American beer by the can. Warms you tonight, costs you tomorrow.
    id: 'beer',
    name: 'Can of cheap beer',
    kind: 'booze',
    value: 100,
    icon: 'icon_beer',
    weight: 0.8,
    calories: 145,
    warmth: 5,
    leftover: 'empty_can',
  },
];
