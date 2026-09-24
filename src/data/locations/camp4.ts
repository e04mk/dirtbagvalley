// Camp 4, the hub: two screens from the parking lot kiosk (west) to Columbia Boulder (east).
// Hotspot boxes are location-wide, top-left based, standing on groundY 150.

import type { Location } from '../schema';
import { strings } from '../strings';

export const camp4: Location = {
  id: 'camp4',
  name: strings['loc.camp4'],
  screens: 2,
  bg: ['bg_camp4_0', 'bg_camp4_1'],
  bgNight: ['bg_camp4_0_night', 'bg_camp4_1_night'],
  groundY: 150,
  exits: [{ side: 'right', to: 'swan_slab', toScreen: 0 }],
  hotspots: [
    // Screen 0: the walk-in entrance by Northside Drive.
    {
      id: 'camp4_sign',
      name: 'Sunnyside Walk-In sign',
      x: 20, y: 96, w: 56, h: 54,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_sign' },
        {
          verb: 'use', label: 'Slap a sticker on it',
          when: { notFlag: 'camp4_sign_stickered' },
          effect: { dirtbag: 2, karma: 0, heat: 3, setFlag: 'camp4_sign_stickered' },
        },
      ],
    },
    {
      id: 'camp4_kiosk',
      name: 'Ranger kiosk',
      x: 104, y: 104, w: 60, h: 46,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_kiosk' },
        {
          verb: 'buy', label: 'Pay for a night ($3)',
          cost: { money: 300 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_paid' },
          effect: { karma: 1, dirtbag: 0, setFlag: 'today_camp4_paid' },
        },
        {
          verb: 'use', label: 'Squat without paying',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_paid' },
          effect: { dirtbag: 3, karma: 0, heat: 8, setFlag: 'today_camp4_paid' },
        },
      ],
    },
    {
      id: 'camp4_board',
      name: 'Bulletin board',
      x: 196, y: 104, w: 56, h: 46,
      actions: [
        { verb: 'look', label: 'Read the notes', dialogue: 'look_camp4_board' },
        {
          verb: 'use', label: 'Pin up a lost-and-found note',
          when: { notFlag: 'camp4_board_note' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'camp4_board_note' },
        },
        {
          verb: 'take', label: 'Tear off a free-food ad',
          when: { notFlag: 'camp4_board_food' },
          effect: {
            dirtbag: 2, karma: 0, give: [{ item: 'top_ramen', n: 2 }],
            setFlag: 'camp4_board_food',
          },
        },
      ],
    },
    // Screen 1: tent sites among the boulders.
    {
      id: 'camp4_bearbox',
      name: 'Bear box',
      x: 344, y: 126, w: 40, h: 24,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_bearbox' },
        {
          verb: 'use', label: 'Latch the lid someone left open',
          when: { notFlag: 'today_camp4_latched' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'today_camp4_latched' },
        },
        {
          verb: 'take', label: "Borrow from a stranger's box",
          when: { notFlag: 'today_camp4_box_raided' },
          effect: {
            dirtbag: 3, karma: 0, heat: 4, give: [{ item: 'top_ramen', n: 1 }],
            setFlag: 'today_camp4_box_raided',
          },
        },
      ],
    },
    {
      id: 'camp4_fire',
      name: 'Fire ring',
      x: 424, y: 132, w: 36, h: 18,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_fire' },
        {
          verb: 'give', label: 'Chip in 25¢ for firewood',
          cost: { money: 25, phase: 1 },
          when: { phase: ['evening', 'night'] },
          effect: { warmth: 15, karma: 2, dirtbag: 0 },
        },
        {
          // Gathering firewood is banned in the Valley, which is the point.
          verb: 'take', label: 'Scrounge sticks by the talus',
          cost: { phase: 1 },
          when: { phase: ['evening', 'night'] },
          effect: { warmth: 15, dirtbag: 2, karma: 0, heat: 5 },
        },
      ],
    },
    {
      id: 'camp4_columbia',
      name: 'Columbia Boulder',
      x: 532, y: 92, w: 84, h: 58,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_columbia' },
        {
          verb: 'climb', label: 'Try Midnight Lightning',
          cost: { phase: 1 },
          effect: { skill: 1, hunger: 10, dirtbag: 1, karma: 0 },
        },
        {
          verb: 'use', label: 'Spot a nervous tourist',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_spotted' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'today_camp4_spotted' },
        },
      ],
    },
  ],
};
