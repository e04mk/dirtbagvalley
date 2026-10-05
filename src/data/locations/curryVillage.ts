// Curry Village: the Mountain Shop and the Mountaineering School (screen 0), the Pizza Deck
// and the showers (screen 1). Reached by the map.

import type { Location } from '../schema';
import { strings } from '../strings';

export const curryVillage: Location = {
  id: 'curry_village',
  name: strings.loc_curry_village,
  mapName: 'Curry',
  mapX: 262,
  mapY: 106,
  screens: 2,
  bg: ['bg_curry_village_0', 'bg_curry_village_1'],
  bgNight: ['bg_curry_village_0_night', 'bg_curry_village_1_night'],
  groundY: 158,
  exits: [],
  hotspots: [
    // Screen 0: the Mountain Shop and the school.
    {
      id: 'curry_mountain_shop',
      name: 'Mountain Shop',
      x: 8, y: 104, w: 130, h: 54,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_curry_mountain_shop' },
        { verb: 'buy', label: 'Browse the gear', store: 'mountain_shop' },
      ],
    },
    {
      id: 'curry_school',
      name: 'Mountaineering School',
      x: 144, y: 110, w: 58, h: 48,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_curry_school' },
        {
          // Shares its daily flag with the Swan Slab rope job: the school hires you once a day.
          verb: 'use', label: 'Haul ropes for the school',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_school_job' },
          effect: { money: 280, karma: 1, dirtbag: 0, setFlag: 'today_school_job', tally: 'shifts_worked' },
        },
      ],
    },
    {
      // The trailhead for Half Dome (M3): the real Mist Trail starts further off at Happy Isles,
      // but the wall's approach begins from here for the game.
      id: 'curry_half_dome_trail',
      name: 'Half Dome trailhead',
      x: 210, y: 104, w: 100, h: 54,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_half_dome_wall' },
        { verb: 'climb', label: 'Start up Half Dome', wall: 'half_dome' },
      ],
    },
    // Screen 1: the Pizza Deck and the showers.
    {
      id: 'curry_pizza_deck',
      name: 'Pizza Deck',
      x: 340, y: 108, w: 120, h: 50,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_curry_pizza_deck' },
        { verb: 'buy', label: 'Buy a slice', store: 'pizza_deck' },
        {
          // Closing time: the staff hand leftovers to whoever helps.
          verb: 'use', label: 'Stack chairs at closing time',
          cost: { phase: 1 },
          when: { phase: ['evening'], notFlag: 'today_pizza_deck' },
          effect: {
            karma: 3, dirtbag: 0, give: [{ item: 'pizza_slice', n: 2 }],
            setFlag: 'today_pizza_deck',
          },
        },
        {
          verb: 'take', label: 'Lurk by the bins for leftovers',
          when: { phase: ['evening'], notFlag: 'today_pizza_deck' },
          effect: {
            dirtbag: 2, karma: 0, setFlag: 'today_pizza_deck',
            chance: [{ p: 0.6, effect: { give: [{ item: 'pizza_slice', n: 1 }] } }],
          },
        },
      ],
    },
    {
      id: 'curry_showers',
      name: 'Showers',
      x: 520, y: 114, w: 90, h: 44,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_curry_showers' },
        {
          verb: 'buy', label: 'Pay for a shower ($2)',
          cost: { money: 200 },
          when: { notFlag: 'today_showered' },
          effect: { karma: 1, dirtbag: 0, warmth: 5, setFlag: 'today_showered', tally: 'showers' },
        },
        {
          verb: 'use', label: 'Sneak into the showers',
          when: { notFlag: 'today_showered' },
          effect: {
            dirtbag: 3, karma: 0, warmth: 5, setFlag: 'today_showered', tally: 'showers_stolen',
            chance: [{ p: 0.25, effect: { heat: 8 } }],
          },
        },
      ],
    },
  ],
};
