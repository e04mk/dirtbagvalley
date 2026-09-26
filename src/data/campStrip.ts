// Your campsite in the camp strip under the world view (TASK 3.3b). Press down in Camp 4 to jump
// in. Boxes are strip-local: x 0..320, y 0..56 from the top of the strip, ground at about y 50.

import type { CampStrip } from './schema';

export const campStrip: CampStrip = {
  id: 'camp_strip',
  hotspots: [
    {
      id: 'strip_tent',
      name: 'Your sleeping spot',
      x: 16, y: 14, w: 64, h: 36,
      actions: [
        { verb: 'sleep', label: 'Go to bed', simAction: 'sleep', when: { phase: ['evening', 'night'] } },
        { verb: 'look', label: 'Look', dialogue: 'look_strip_tent' },
      ],
    },
    {
      id: 'strip_fire',
      name: 'Your fire',
      x: 104, y: 34, w: 28, h: 16,
      actions: [
        {
          verb: 'use', label: 'Sit by the fire',
          cost: { phase: 1 },
          // One fire a day, shared with the fire ring: firewood is the limit (balance target).
          when: { phase: ['evening', 'night'], notFlag: 'today_fire' },
          effect: { warmth: 10, dirtbag: 0, karma: 0, setFlag: 'today_fire' },
        },
        { verb: 'look', label: 'Look', dialogue: 'look_strip_fire' },
      ],
    },
    {
      id: 'strip_bearbox',
      name: 'Bear box',
      x: 156, y: 30, w: 32, h: 20,
      actions: [
        { verb: 'use', label: 'Put all food in', simAction: 'stash' },
        { verb: 'take', label: 'Take all food out', simAction: 'unstash' },
        { verb: 'look', label: 'Look', dialogue: 'look_strip_bearbox' },
      ],
    },
    {
      id: 'strip_snacks',
      name: 'Snack bag',
      x: 200, y: 34, w: 16, h: 12,
      actions: [
        { verb: 'use', label: 'Eat something', opens: 'pack' },
        { verb: 'look', label: 'Look', dialogue: 'look_strip_snacks' },
      ],
    },
    {
      id: 'strip_gear',
      name: 'Gear pile',
      x: 224, y: 20, w: 94, h: 30,
      actions: [
        { verb: 'use', label: 'Go through gear', opens: 'pack' },
        { verb: 'look', label: 'Look', dialogue: 'look_strip_gear' },
      ],
    },
  ],
};
