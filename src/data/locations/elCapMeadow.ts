// El Cap Meadow: tourists with binoculars under El Capitan (screen 0, with the trail down to
// Cookie Cliff) and El Cap Bridge over the Merced (screen 1, with the trail to the Manure Pile).

import type { Location } from '../schema';
import { strings } from '../strings';

export const elCapMeadow: Location = {
  id: 'el_cap_meadow',
  name: strings.loc_el_cap_meadow,
  mapName: 'El Cap Meadow',
  mapX: 56,
  mapY: 92,
  screens: 2,
  bg: ['bg_el_cap_meadow_0', 'bg_el_cap_meadow_1'],
  bgNight: ['bg_el_cap_meadow_0_night', 'bg_el_cap_meadow_1_night'],
  groundY: 158,
  exits: [
    { side: 'up', to: 'cookie_cliff', x: 36 },
    { side: 'up', to: 'manure_pile', x: 480 },
  ],
  // Coyotes hunt the meadow at dusk and at night.
  danger: {
    phases: ['evening', 'night'],
    effect: { chance: [{ p: 0.3, effect: { event: 'chase_coyote' } }] },
  },
  // Northside Drive runs along the meadow; the Merced is under the bridge on screen 1.
  ambience: [{ sound: 'cars', x: 150 }, { sound: 'river', x: 600 }],
  props: [
    {
      gfx: 'npc_tourist_binoculars', x: 120, y: 116, anim: 'idle',
      when: { phase: ['morning', 'afternoon'] }, // same hours as their hotspot
    },
  ],
  hotspots: [
    // Screen 0: El Cap and the people staring at it.
    {
      id: 'meadow_el_cap',
      name: 'El Capitan',
      x: 186, y: 12, w: 134, h: 146, // starts right of the tourists' box so the two never overlap
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_meadow_el_cap' },
        // Big walls (M3): each route starts here. `wall` sends start_wall (contracts M3);
        // set the goal at the Camp 4 bulletin board first to see its checklist.
        { verb: 'look', label: 'Study the Nose', dialogue: 'look_meadow_nose' },
        { verb: 'climb', label: 'Start up the Nose', wall: 'nose' },
        { verb: 'look', label: 'Study Zodiac', dialogue: 'look_meadow_zodiac' },
        { verb: 'climb', label: 'Start up Zodiac', wall: 'zodiac' },
        { verb: 'look', label: 'Study Sea of Dreams', dialogue: 'look_meadow_sea' },
        { verb: 'climb', label: 'Start up Sea of Dreams', wall: 'sea' },
      ],
    },
    {
      id: 'meadow_tourists',
      name: 'Tourists with binoculars',
      x: 120, y: 118, w: 64, h: 40,
      when: { phase: ['morning', 'afternoon'] },
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_meadow_tourists' },
        {
          verb: 'talk', label: 'Point out the climbers on the Nose',
          when: { notFlag: 'today_meadow_tourists' },
          effect: { money: 100, karma: 2, dirtbag: 0, setFlag: 'today_meadow_tourists' },
        },
        {
          verb: 'talk', label: 'Rent them their own binoculars',
          when: { notFlag: 'today_meadow_tourists' },
          effect: { money: 140, dirtbag: 2, karma: 0, setFlag: 'today_meadow_tourists' },
        },
      ],
    },
    // Screen 1: the bridge and the river.
    {
      id: 'meadow_bridge',
      name: 'El Cap Bridge',
      x: 568, y: 126, w: 72, h: 32,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_meadow_bridge' },
        {
          verb: 'take', label: 'Pick cans out of the river',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_meadow_cans' },
          effect: {
            give: [{ item: 'empty_can', n: 12 }], karma: 1, dirtbag: 0, setFlag: 'today_meadow_cans',
          },
        },
      ],
    },
  ],
};
