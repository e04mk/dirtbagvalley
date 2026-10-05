// The Ahwahnee: the Great Lounge (warm, free coffee, security), fancy tourists with luggage, and
// the start of Royal Arches behind the hotel. One screen, reached by the map.

import type { Location } from '../schema';
import { strings } from '../strings';

export const ahwahnee: Location = {
  id: 'ahwahnee',
  name: strings.loc_ahwahnee,
  mapName: 'Ahwahnee',
  mapX: 222,
  mapY: 78,
  screens: 1,
  bg: ['bg_ahwahnee_0'],
  bgNight: ['bg_ahwahnee_0_night'],
  groundY: 158,
  exits: [],
  props: [
    {
      gfx: 'npc_ahwahnee_guests', x: 150, y: 116, anim: 'idle',
      when: { phase: ['morning', 'afternoon', 'evening'] }, // same hours as their hotspot
    },
  ],
  hotspots: [
    {
      id: 'ahwahnee_lounge',
      name: 'The Great Lounge',
      x: 16, y: 98, w: 120, h: 60,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_ahwahnee_lounge' },
        {
          // Warm until security notices the chalk on the sofa.
          verb: 'use', label: 'Warm up by the big fireplace',
          cost: { phase: 1 },
          when: { notFlag: 'today_ahwahnee_lounge' },
          effect: {
            warmth: 12, dirtbag: 2, karma: 0, setFlag: 'today_ahwahnee_lounge', tally: 'lounge_visits',
            chance: [{ p: 0.3, effect: { heat: 8, event: 'thrown_out' } }],
          },
        },
        {
          verb: 'take', label: 'Help yourself to the guest coffee',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_ahwahnee_coffee' },
          effect: {
            give: [{ item: 'coffee', n: 1 }], dirtbag: 1, karma: 0, heat: 2,
            setFlag: 'today_ahwahnee_coffee',
          },
        },
      ],
    },
    {
      id: 'ahwahnee_guests',
      name: 'Guests with luggage',
      x: 150, y: 116, w: 60, h: 42,
      when: { phase: ['morning', 'afternoon', 'evening'] },
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_ahwahnee_guests' },
        {
          verb: 'use', label: 'Carry their luggage in',
          cost: { phase: 1 },
          when: { notFlag: 'today_ahwahnee_guests' },
          effect: { money: 160, karma: 2, dirtbag: 0, setFlag: 'today_ahwahnee_guests' },
        },
        {
          verb: 'talk', label: 'Pose as a famous climber for tips',
          when: { notFlag: 'today_ahwahnee_guests' },
          effect: { money: 220, dirtbag: 2, karma: 0, setFlag: 'today_ahwahnee_guests' },
        },
      ],
    },
    {
      id: 'ahwahnee_royal_arches',
      name: 'Royal Arches (5.7 A0)',
      x: 228, y: 12, w: 92, h: 146,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_ahwahnee_royal_arches' },
        { verb: 'climb', label: 'Climb Royal Arches', crag: 'royal_arches' },
      ],
    },
  ],
};

// Washington Column, across the valley from Half Dome: Astroman now, the South Face wall in M3.
export const washingtonColumn: Location = {
  id: 'washington_column',
  name: strings.loc_washington_column,
  mapName: 'Wash. Column',
  mapX: 240,
  mapY: 62,
  screens: 1,
  bg: ['bg_washington_column_0'],
  bgNight: ['bg_washington_column_0_night'],
  groundY: 158,
  exits: [],
  hotspots: [
    {
      id: 'column_astroman',
      name: 'Astroman (5.11c)',
      x: 110, y: 12, w: 100, h: 146,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_column_astroman' },
        { verb: 'climb', label: 'Climb Astroman', crag: 'astroman' },
      ],
    },
    {
      // The South Face wall (M3), left of Astroman on the same formation.
      id: 'column_south_face',
      name: 'South Face (5.8 C1)',
      x: 6, y: 20, w: 96, h: 138,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_column_south_face' },
        { verb: 'climb', label: 'Start up the South Face', wall: 'column' },
      ],
    },
  ],
};
