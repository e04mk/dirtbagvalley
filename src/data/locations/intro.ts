// The Camp 4 intro (TASK 4): a raven steals your granola, and chasing it teaches walking and E.
// Step 1: the raven on the picnic table (screen 0). Step 2: on the far bear box (screen 1).

import type { Hotspot } from '../schema';

export const introHotspots: Hotspot[] = [
  {
    id: 'intro_raven_table',
    name: 'Raven with your granola',
    x: 106, y: 126, w: 38, h: 32,
    when: { notFlag: 'intro_raven_fled' },
    actions: [
      {
        verb: 'use', label: 'Shoo the raven',
        dialogue: 'intro_raven_flees',
        effect: { dirtbag: 0, karma: 0, setFlag: 'intro_raven_fled' },
      },
    ],
  },
  {
    id: 'intro_raven_bearbox',
    name: 'Raven with your granola',
    x: 580, y: 120, w: 32, h: 38,
    when: { flag: 'intro_raven_fled', notFlag: 'intro_done' },
    actions: [{ verb: 'use', label: 'Get your granola back', dialogue: 'intro_raven_standoff' }],
  },
];
