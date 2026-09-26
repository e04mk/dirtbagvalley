// Yosemite Lodge: the Mountain Room Bar (screen 0), the cafeteria's back door and the dumpsters
// (screen 1). A short walk from Swan Slab, so its left edge leads back there.

import type { Location } from '../schema';
import { strings } from '../strings';

export const yosemiteLodge: Location = {
  id: 'yosemite_lodge',
  name: strings.loc_yosemite_lodge,
  mapName: 'Lodge',
  mapX: 150,
  mapY: 80,
  screens: 2,
  bg: ['bg_yosemite_lodge_0', 'bg_yosemite_lodge_1'],
  bgNight: ['bg_yosemite_lodge_0_night', 'bg_yosemite_lodge_1_night'],
  groundY: 150,
  exits: [{ side: 'left', to: 'swan_slab', toScreen: 0 }],
  // Northside Drive fronts the whole Lodge; the falls are the far side, past the cafeteria.
  ambience: [{ sound: 'cars' }, { sound: 'falls', x: 560 }],
  hotspots: [
    // Screen 0: the Mountain Room Bar.
    {
      id: 'lodge_bar',
      name: 'Mountain Room Bar',
      x: 30, y: 104, w: 120, h: 46,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_lodge_bar' },
        { verb: 'buy', label: 'Order a beer', store: 'mountain_room_bar' },
        {
          // Tourists leave half-full pitchers when the shuttle comes.
          verb: 'take', label: "Finish a tourist's pitcher",
          when: { phase: ['evening', 'night'], notFlag: 'today_lodge_pitcher' },
          effect: {
            dirtbag: 3, karma: 0, heat: 3, setFlag: 'today_lodge_pitcher',
            chance: [{ p: 0.6, effect: { give: [{ item: 'beer', n: 1 }] } }],
          },
        },
        {
          verb: 'use', label: 'Clear the empties for the bartender',
          when: { phase: ['evening', 'night'], notFlag: 'today_lodge_pitcher' },
          effect: {
            karma: 2, dirtbag: 0, give: [{ item: 'empty_can', n: 10 }],
            setFlag: 'today_lodge_pitcher',
          },
        },
      ],
    },
    // Screen 1: the cafeteria and its dumpsters.
    {
      id: 'lodge_cafeteria',
      name: 'Cafeteria back door',
      x: 350, y: 100, w: 100, h: 50,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_lodge_cafeteria' },
        {
          // Odd job: the dish pit is always one washer short.
          verb: 'use', label: 'Wash dishes for $3.20',
          cost: { phase: 1 },
          when: { phase: ['evening'], notFlag: 'today_lodge_dishes' },
          effect: { money: 320, karma: 1, dirtbag: 0, setFlag: 'today_lodge_dishes', tally: 'shifts_worked' },
        },
        {
          verb: 'use', label: 'Wash dishes, eat off the plates',
          cost: { phase: 1 },
          when: { phase: ['evening'], notFlag: 'today_lodge_dishes' },
          effect: {
            money: 320, hunger: -15, dirtbag: 2, karma: 0,
            setFlag: 'today_lodge_dishes', tally: 'shifts_worked',
          },
        },
      ],
    },
    {
      id: 'lodge_dumpster',
      name: 'Lodge dumpsters',
      x: 534, y: 118, w: 78, h: 32,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_lodge_dumpster' },
        {
          verb: 'dive', label: 'Dive the dumpster',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'] },
          effect: {
            dirtbag: 3, karma: 0, tally: 'dumpster_dives',
            chance: [
              { p: 0.4, effect: { give: [{ item: 'day_old_bagel', n: 1 }] } },
              { p: 0.6, effect: { give: [{ item: 'empty_can', n: 12 }] } },
              { p: 0.35, effect: { heat: 10 } },
            ],
          },
        },
        {
          verb: 'dive', label: 'Dive the dumpster',
          cost: { phase: 1 },
          when: { phase: ['evening', 'night'] },
          effect: {
            dirtbag: 4, karma: 0, tally: 'dumpster_dives',
            chance: [
              { p: 0.6, effect: { give: [{ item: 'day_old_bagel', n: 1 }] } },
              { p: 0.6, effect: { give: [{ item: 'empty_can', n: 12 }] } },
              { p: 0.1, effect: { heat: 10 } },
              { p: 0.35, effect: { event: 'chase_bear' } },
            ],
          },
        },
      ],
    },
  ],
};
