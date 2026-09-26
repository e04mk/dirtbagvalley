// The stores of the M1 slice, with 1994 Valley prices in cents (a bit above town prices),
// plus the Camp 4 bulletin board, where used gear is bought and sold.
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
      { itemId: 'hot_cocoa', price: 45 },
      { itemId: 'water_jug', price: 129 },
      { itemId: 'beer', price: 100 },
      { itemId: 'cheapo_bag', price: 1799 }, // thin; the good bag is at the Mountain Shop (M2)
      { itemId: 'headlamp', price: 2299 },   // about $22 with the battery in 1994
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
      { itemId: 'degnans_soup', price: 225 },
    ],
    hours: ['morning', 'afternoon', 'evening'],
  },
  {
    // Not a shop: the Camp 4 bulletin board, where used gear changes hands for cash.
    id: 'camp4_board',
    name: 'Bulletin board',
    locationId: 'camp4',
    // Used gear at about a third of new, one of each until someone buys it (contracts 16).
    stock: [
      { itemId: 'wool_blanket', price: 300, limit: 1 },
      { itemId: 'belay_device', price: 500, limit: 1 },   // a figure-eight with a groove
      { itemId: 'backpack', price: 1200, limit: 1 },      // duct tape on one strap
      { itemId: 'harness', price: 1500, limit: 1 },       // faded, one buckle sticky
      { itemId: 'small_rack', price: 4000, limit: 1 },    // frayed stopper wires, two hexes
      { itemId: 'rope', price: 4500, limit: 1 },          // core shots, cut to 45 m
      { itemId: 'cams', price: 7500, limit: 1 },          // two Friends, one sticky trigger
      // A party that bailed off a wall (or went home for good) left these behind.
      { itemId: 'aiders', price: 2000, limit: 1 },        // one rung duct-taped back on
      { itemId: 'haul_bag', price: 4500, limit: 1 },      // a hauled-to-death pig, still holds air
      { itemId: 'hooks', price: 900, limit: 1 },          // a film canister of assorted talons
      { itemId: 'sleeping_bag', price: 3000, limit: 1 },  // flat in a few spots, still keeps warm
    ],
    restockDays: 4,
    buys: [
      { itemId: 'carabiner', price: 300 },
      { itemId: 'stopper', price: 400 },
    ],
    hours: ['morning', 'afternoon', 'evening', 'night'],
  },
  {
    // The Mountain Shop in Curry Village: full-price climbing gear, 1994 catalogue prices.
    id: 'mountain_shop',
    name: 'Mountain Shop',
    locationId: 'curry_village',
    stock: [
      { itemId: 'harness', price: 4995 },
      { itemId: 'belay_device', price: 1495 },
      { itemId: 'rope', price: 13995 },
      { itemId: 'small_rack', price: 11995 },
      { itemId: 'cams', price: 21995 },     // four Friends at about $55 each
      { itemId: 'backpack', price: 3995 },
      { itemId: 'sleeping_bag', price: 8995 },
      { itemId: 'headlamp', price: 2495 },
      // Big-wall gear (M3): behind the counter, for the parties headed up El Cap or the Column.
      { itemId: 'aiders', price: 5995 },
      { itemId: 'ascenders', price: 16995 },
      { itemId: 'haul_bag', price: 16995 },
      { itemId: 'double_rack', price: 21995 },
      { itemId: 'portaledge', price: 37995 },
      { itemId: 'hooks', price: 2995 },
      { itemId: 'copperheads', price: 3995 },
      { itemId: 'beaks', price: 5495 },
      { itemId: 'rivet_hangers', price: 1895 },
      { itemId: 'storm_fly', price: 14995 },
      { itemId: 'wall_food', price: 350 },
    ],
    // Booty at used-gear prices: the Mountain Shop takes it, no questions asked.
    buys: [
      { itemId: 'stuck_nut', price: 225 },
      { itemId: 'lost_cam', price: 2100 },
    ],
    hours: ['morning', 'afternoon', 'evening'],
  },
  {
    // The Pizza Deck at Curry Village: slices by the oven, afternoons and evenings.
    id: 'pizza_deck',
    name: 'Pizza Deck',
    locationId: 'curry_village',
    stock: [
      { itemId: 'pizza_hot', price: 225 },
      { itemId: 'beer', price: 200 },
    ],
    hours: ['afternoon', 'evening'],
  },
  {
    // The Mountain Room Bar at Yosemite Lodge: beer at bar prices, evenings and nights.
    id: 'mountain_room_bar',
    name: 'Mountain Room Bar',
    locationId: 'yosemite_lodge',
    stock: [{ itemId: 'beer', price: 250 }],
    hours: ['evening', 'night'],
  },
];
