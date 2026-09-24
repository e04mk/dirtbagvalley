// Swan Slab: the polished beginner crag a short walk east of Camp 4, always full of tourists.
// One screen. The crag model (skill caps, booty) replaces the flat skill effect in M1.

import type { Location } from '../schema';
import { strings } from '../strings';

export const swanSlab: Location = {
  id: 'swan_slab',
  name: strings['loc.swan_slab'],
  screens: 1,
  bg: ['bg_swan_slab_0'],
  bgNight: ['bg_swan_slab_0_night'],
  groundY: 150,
  exits: [{ side: 'left', to: 'camp4', toScreen: 1 }],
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
            give: [{ item: 'empty_can', n: 4 }], dirtbag: 1, karma: 0,
            setFlag: 'today_swan_cans',
          },
        },
        {
          verb: 'use', label: 'Pack out all the trash',
          cost: { phase: 1 },
          when: { notFlag: 'today_swan_cans' },
          effect: {
            give: [{ item: 'empty_can', n: 4 }], karma: 3, dirtbag: 0,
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
        {
          verb: 'climb', label: 'Toprope the slab',
          cost: { phase: 1 },
          effect: { skill: 2, hunger: 10, dirtbag: 0, karma: 0 },
        },
        {
          verb: 'climb', label: 'Solo it in old shoes',
          cost: { phase: 1 },
          effect: { skill: 2, hunger: 10, dirtbag: 3, karma: 0 },
        },
      ],
    },
    {
      id: 'swan_slab_tourists',
      name: 'Tourists with a camera',
      x: 240, y: 110, w: 40, h: 40,
      when: { phase: ['morning', 'afternoon'] },
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_swan_slab_tourists' },
        {
          verb: 'use', label: 'Pose on the slab for tips',
          cost: { phase: 1 },
          when: { notFlag: 'today_swan_posed' },
          effect: { money: 100, dirtbag: 2, karma: 0, setFlag: 'today_swan_posed' },
        },
        {
          verb: 'talk', label: 'Teach the kids a figure eight',
          cost: { phase: 1 },
          when: { notFlag: 'today_swan_taught' },
          effect: {
            karma: 3, dirtbag: 0, give: [{ item: 'pizza_slice', n: 1 }],
            setFlag: 'today_swan_taught',
          },
        },
      ],
    },
  ],
};
