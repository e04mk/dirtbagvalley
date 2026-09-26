// Swan Slab: the polished beginner crag a short walk east of Camp 4, always full of tourists.
// One screen. Climbing it is the swan_slab crag; the tourists are NPCs (npcs/tourists.ts).

import type { Location } from '../schema';
import { strings } from '../strings';

export const swanSlab: Location = {
  id: 'swan_slab',
  name: strings.loc_swan_slab,
  mapName: 'Swan Slab',
  mapX: 140,
  mapY: 66,
  screens: 1,
  bg: ['bg_swan_slab_0'],
  bgNight: ['bg_swan_slab_0_night'],
  groundY: 150,
  exits: [
    { side: 'left', to: 'camp4', toScreen: 1 },
    { side: 'right', to: 'yosemite_lodge', toScreen: 0 },
  ],
  hotspots: [
    {
      id: 'swan_slab_cans',
      name: 'Cans in the bushes',
      x: 16, y: 136, w: 32, h: 14,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_swan_slab_cans' },
        {
          verb: 'take', label: 'Grab the cans',
          when: { notFlag: 'today_swan_cans' },
          effect: {
            give: [{ item: 'empty_can', n: 12 }], dirtbag: 1, karma: 0,
            setFlag: 'today_swan_cans',
          },
        },
        {
          verb: 'use', label: 'Pack out all the trash',
          when: { notFlag: 'today_swan_cans' },
          effect: {
            give: [{ item: 'empty_can', n: 12 }], karma: 3, dirtbag: 0,
            setFlag: 'today_swan_cans',
          },
        },
      ],
    },
    {
      id: 'swan_slab_rock',
      name: 'Swan Slab',
      x: 64, y: 16, w: 160, h: 134,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_swan_slab_rock' },
        { verb: 'climb', label: 'Toprope the slab', crag: 'swan_slab' },
        {
          // Same climb, no rope: the effect is the bonus on top of the crag send.
          verb: 'climb', label: 'Solo it in old shoes', crag: 'swan_slab',
          effect: { dirtbag: 3, karma: 0 },
        },
        {
          // Odd job: the Mountaineering School teaches here and always needs hands.
          verb: 'use', label: 'Pull ropes for the climbing school',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_school_job' },
          effect: { money: 280, karma: 1, dirtbag: 0, setFlag: 'today_school_job', tally: 'shifts_worked' },
        },
        {
          verb: 'use', label: 'Pose on the slab for tips',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_swan_posed' },
          effect: { money: 150, dirtbag: 2, karma: 0, setFlag: 'today_swan_posed' },
        },
      ],
    },
  ],
};
