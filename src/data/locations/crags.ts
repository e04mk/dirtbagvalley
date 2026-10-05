// The one-screen crag locations reached by the ▲ trails from El Cap Meadow (contracts 15).
// Each rock hotspot sends climb_crag; a 'down' exit leads back down the trail to the meadow.

import type { Location } from '../schema';
import { strings } from '../strings';

export const manurePile: Location = {
  id: 'manure_pile',
  name: strings.loc_manure_pile,
  mapName: 'Manure Pile',
  mapX: 88,
  mapY: 74,
  screens: 1,
  bg: ['bg_manure_pile_0'],
  bgNight: ['bg_manure_pile_0_night'],
  groundY: 158,
  exits: [{ side: 'down', to: 'el_cap_meadow', toScreen: 1, x: 300 }],
  hotspots: [
    {
      id: 'manure_after_six',
      name: 'After Six (5.7)',
      x: 60, y: 18, w: 90, h: 140,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_manure_after_six' },
        { verb: 'climb', label: 'Lead After Six', crag: 'after_six' },
      ],
    },
    {
      id: 'manure_nutcracker',
      name: 'Nutcracker (5.8)',
      x: 180, y: 14, w: 90, h: 144,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_manure_nutcracker' },
        { verb: 'climb', label: 'Lead Nutcracker', crag: 'nutcracker' },
      ],
    },
  ],
};

export const cookieCliff: Location = {
  id: 'cookie_cliff',
  name: strings.loc_cookie_cliff,
  mapName: 'Cookie Cliff',
  mapX: 18,
  mapY: 118,
  screens: 1,
  bg: ['bg_cookie_cliff_0'],
  bgNight: ['bg_cookie_cliff_0_night'],
  groundY: 158,
  exits: [{ side: 'down', to: 'el_cap_meadow', toScreen: 0, x: 290 }],
  hotspots: [
    {
      id: 'cookie_outer_limits',
      name: 'Outer Limits (5.10c)',
      x: 130, y: 14, w: 90, h: 144,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_cookie_outer_limits' },
        { verb: 'climb', label: 'Lead Outer Limits', crag: 'outer_limits' },
      ],
    },
  ],
};
