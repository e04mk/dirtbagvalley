// Yosemite Village: the Village Store and its recycling point (screen 0), Degnan's Deli and the
// dumpster behind it (screen 1). Reached by the map; the Lodge between it and Camp 4 comes in M2.

import type { Location } from '../schema';
import { strings } from '../strings';

export const yosemiteVillage: Location = {
  id: 'yosemite_village',
  name: strings.loc_yosemite_village,
  mapName: 'Village',
  mapX: 196,
  mapY: 84,
  screens: 2,
  bg: ['bg_yosemite_village_0', 'bg_yosemite_village_1'],
  bgNight: ['bg_yosemite_village_0_night', 'bg_yosemite_village_1_night'],
  groundY: 158,
  exits: [],
  // The falls are toward Degnan's end of the developed area.
  ambience: [{ sound: 'falls', x: 450 }],
  props: [
    {
      gfx: 'npc_tourist_cart', x: 248, y: 116, anim: 'idle',
      when: { phase: ['morning', 'afternoon', 'evening'] },
    },
  ],
  hotspots: [
    // Screen 0: the Village Store.
    {
      id: 'village_store_door',
      name: 'Village Store',
      x: 40, y: 98, w: 120, h: 60,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_village_store_door' },
        { verb: 'buy', label: 'Go shopping', store: 'village_store' },
        {
          // Odd job: the stock boy never shows up after payday. Afternoons only: you arrive
          // from Camp 4 at noon, work, and still have the evening for a dive or Degnan's.
          verb: 'use', label: 'Stock shelves for $3.50',
          cost: { phase: 1 },
          when: { phase: ['afternoon'], notFlag: 'today_store_shift' },
          effect: { money: 350, karma: 1, dirtbag: 0, setFlag: 'today_store_shift', tally: 'shifts_worked' },
        },
        {
          verb: 'take', label: 'Pocket a dented can of beans',
          when: { notFlag: 'today_store_pocketed' },
          effect: {
            give: [{ item: 'canned_beans', n: 1 }], dirtbag: 2, karma: 0, heat: 5,
            setFlag: 'today_store_pocketed',
          },
        },
      ],
    },
    {
      id: 'village_recycling',
      name: 'Recycling bins',
      x: 188, y: 130, w: 44, h: 28,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_village_recycling' },
        { verb: 'give', label: 'Return cans for 5 cents each', store: 'village_store' },
      ],
    },
    {
      // Tourists with full shopping carts and no idea where their car is.
      id: 'village_tourists',
      name: 'Tourists with shopping carts',
      x: 248, y: 118, w: 56, h: 40,
      when: { phase: ['morning', 'afternoon', 'evening'] },
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_village_tourists' },
        {
          verb: 'use', label: 'Carry their groceries to the car',
          when: { notFlag: 'today_village_carried' },
          effect: { money: 150, karma: 2, dirtbag: 0, setFlag: 'today_village_carried' },
        },
        {
          verb: 'talk', label: 'Sell them a "real climber" photo',
          when: { notFlag: 'today_village_carried' },
          effect: { money: 200, dirtbag: 2, karma: 0, setFlag: 'today_village_carried' },
        },
      ],
    },
    {
      // The Visitor Center and ranger station: tomorrow's forecast on the board outside.
      id: 'village_visitor_center',
      name: 'Visitor Center',
      x: 4, y: 104, w: 30, h: 54,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_village_visitor_center' },
        { verb: 'use', label: "Read tomorrow's forecast", opens: 'forecast' },
      ],
    },
    // Screen 1: Degnan's and the dumpster out back.
    {
      id: 'degnans_door',
      name: "Degnan's Deli",
      x: 350, y: 104, w: 110, h: 54,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_degnans_door' },
        { verb: 'buy', label: 'Order at the counter', store: 'degnans' },
        {
          // The old cup makes the counter staff assume you already paid once today.
          verb: 'use', label: 'Refill your old cup for free',
          when: { hasItem: 'old_cup', notFlag: 'today_degnans_refill' },
          effect: {
            dirtbag: 2, karma: 0, heat: 2, give: [{ item: 'coffee', n: 1 }],
            setFlag: 'today_degnans_refill',
          },
        },
        {
          verb: 'buy', label: 'Pay for a coffee refill (95c)',
          cost: { money: 95 },
          when: { hasItem: 'old_cup', notFlag: 'today_degnans_refill' },
          effect: { karma: 2, dirtbag: 0, give: [{ item: 'coffee', n: 1 }], setFlag: 'today_degnans_refill' },
        },
      ],
    },
    {
      id: 'degnans_dumpster',
      name: 'Dumpster behind Degnan\'s',
      x: 516, y: 126, w: 48, h: 32,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_degnans_dumpster' },
        {
          // In daylight people see you, but the bears are asleep.
          verb: 'dive', label: 'Dive the dumpster',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'] },
          effect: {
            dirtbag: 3, karma: 0, tally: 'dumpster_dives',
            chance: [
              { p: 0.4, effect: { give: [{ item: 'day_old_bagel', n: 1 }] } },
              { p: 0.2, effect: { give: [{ item: 'pizza_slice', n: 1 }] } },
              { p: 0.7, effect: { give: [{ item: 'empty_can', n: 15 }] } },
              { p: 0.3, effect: { money: 60 } }, // change in a sandwich wrapper
              { p: 0.35, effect: { heat: 10 } },
            ],
          },
        },
        {
          // After dinner there is more food, fewer rangers, and bears.
          verb: 'dive', label: 'Dive the dumpster',
          cost: { phase: 1 },
          when: { phase: ['evening', 'night'] },
          effect: {
            dirtbag: 4, karma: 0, tally: 'dumpster_dives',
            chance: [
              { p: 0.6, effect: { give: [{ item: 'day_old_bagel', n: 1 }] } },
              { p: 0.35, effect: { give: [{ item: 'pizza_slice', n: 1 }] } },
              { p: 0.7, effect: { give: [{ item: 'empty_can', n: 15 }] } },
              { p: 0.3, effect: { money: 60 } },
              { p: 0.1, effect: { heat: 10 } },
              { p: 0.35, effect: { event: 'chase_bear' } },
            ],
          },
        },
        {
          verb: 'use', label: 'Haul the trash out for the staff',
          cost: { phase: 1 },
          when: { phase: ['afternoon', 'evening'], notFlag: 'today_degnans_helped' },
          effect: {
            money: 200, karma: 3, dirtbag: 0, give: [{ item: 'degnans_sandwich', n: 1 }],
            setFlag: 'today_degnans_helped',
          },
        },
        {
          // A keepsake, not a daily haul: once you have a cup, you have it for the season.
          verb: 'take', label: 'Fish a dented cup out of the bin',
          when: { notFlag: 'found_old_cup' },
          effect: { dirtbag: 1, karma: 0, give: [{ item: 'old_cup', n: 1 }], setFlag: 'found_old_cup' },
        },
      ],
    },
  ],
};
