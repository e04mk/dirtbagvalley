// Everything you can carry. Values are 1994 prices in cents; weights are in pounds.
// Store prices live in the Store data; `value` is what an item is worth in trade.

import type { Item } from './schema';

export const items: Item[] = [
  {
    // 3 oz brick, about 380 kcal. Cheap in town, marked up in the Valley.
    id: 'top_ramen',
    name: 'Top Ramen',
    kind: 'food',
    value: 35,
    icon: 'icon_top_ramen',
    weight: 0.2,
    calories: 380,
    warmth: 5, // only if you can boil water, but let us be kind
  },
  {
    // Pizza Deck slices went for about $2.25. A cold leftover one is worth nothing and everything.
    id: 'pizza_slice',
    name: 'Leftover pizza slice',
    kind: 'food',
    value: 0,
    icon: 'icon_pizza_slice',
    weight: 0.3,
    calories: 300,
  },
  {
    // A gallon of drinking water at the Village Store, about $1.29. The empty jug is a container.
    id: 'water_jug',
    name: 'Gallon water jug',
    kind: 'water',
    value: 129,
    icon: 'icon_water_jug',
    weight: 8.3,
    gallons: 1,
  },
  {
    // Returnable at the Village Store recycling point. TASK sets 5¢ each.
    id: 'empty_can',
    name: 'Empty beer can',
    kind: 'junk',
    value: 5,
    icon: 'icon_empty_can',
    weight: 0.05,
  },
];
