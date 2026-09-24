// The stores of the M1 slice, with 1994 Valley prices in cents (a bit above town prices),
// plus the Camp 4 bulletin board, which only buys used gear.
// Hours are the phases a store is open; nothing is open at night.

import type { Store } from './schema';

export const stores: Store[] = [
  {
    // The big grocery in Yosemite Village, with the recycling point out front.
    id: 'village_store',
    name: 'Village Store',
    locationId: 'yosemite_village',
    stock: [
      { itemId: 'top_ramen', price: 35 },
      { itemId: 'canned_beans', price: 89 },
      { itemId: 'granola_bar', price: 60 },
      { itemId: 'water_jug', price: 129 },
      { itemId: 'beer', price: 100 },
      { itemId: 'cheapo_bag', price: 1799 }, // thin; the good bag is at the Mountain Shop (M2)
    ],
    buys: [{ itemId: 'empty_can', price: 5 }],
    hours: ['morning', 'afternoon', 'evening'],
  },
  {
    // Degnan's Deli: sandwiches made to order, and the dumpster out back.
    id: 'degnans',
    name: "Degnan's Deli",
    locationId: 'yosemite_village',
    stock: [
      { itemId: 'degnans_sandwich', price: 450 },
      { itemId: 'coffee', price: 95 },
    ],
    hours: ['morning', 'afternoon', 'evening'],
  },
  {
    // Not a shop: the Camp 4 bulletin board, where used gear changes hands for cash.
    id: 'camp4_board',
    name: 'Bulletin board',
    locationId: 'camp4',
    stock: [],
    buys: [
      { itemId: 'carabiner', price: 300 },
      { itemId: 'stopper', price: 400 },
    ],
    hours: ['morning', 'afternoon', 'evening', 'night'],
  },
];
