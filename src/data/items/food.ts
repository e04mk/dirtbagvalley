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
  food('top_ramen', 'Top Ramen', 35, 0.2, 380, 5),   // the dirtbag caviar
  food('pizza_slice', 'Leftover pizza slice', 0, 0.3, 300), // cold, and breakfast is saved
  food('day_old_bagel', 'Day-old bagel', 0, 0.3, 250),
  food('canned_beans', 'Can of beans', 89, 1, 400),
  food('granola_bar', 'Granola bar', 60, 0.1, 200),
  food('degnans_sandwich', "Degnan's sandwich", 450, 0.6, 650),
  food('coffee', 'Cup of coffee', 95, 0.5, 5, 10),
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
