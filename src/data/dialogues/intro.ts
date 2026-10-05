// The intro's dialogues: waking up on day 1, and the raven that takes your breakfast.
// intro_wake opens the run; the raven ones come from the intro hotspots in Camp 4.

import type { Dialogue } from '../schema';

export const introDialogues: Dialogue[] = [
  {
    id: 'intro_wake',
    nodes: {
      start: {
        speaker: 'player',
        say: 'Yesus, it is cold.',
        text: 'Camp 4. Three dollars fifty, old shoes, and one\ngranola bar. Yesus, it is cold.\nAnd... where is my granola?',
      },
    },
  },
  {
    id: 'intro_raven_flees',
    nodes: {
      start: {
        speaker: 'player',
        say: 'Hey! Give it back!',
        text: 'Hey! That is my breakfast, you black devil!\nIt flies off to the east with it. Of course.',
      },
    },
  },
  {
    id: 'intro_raven_standoff',
    nodes: {
      start: {
        speaker: 'player',
        text: 'The raven sits on a bear box with my granola.\nIt looks at me. I look at it. Two dirtbags.',
        choices: [
          {
            text: 'Grab it back. My granola, bird.',
            next: 'grabbed',
            effect: {
              give: [{ item: 'granola_bar', n: 1 }], dirtbag: 1, karma: 0, setFlag: 'intro_done',
            },
          },
          {
            text: 'Let it keep it. It is hungry too.',
            next: 'shared',
            effect: { karma: 2, dirtbag: 0, setFlag: 'intro_done' },
          },
        ],
      },
      grabbed: {
        speaker: 'player',
        text: 'Got it! A bit pecked. Breakfast is saved.\nFood goes in the bear box, or it is not mine.',
      },
      shared: {
        speaker: 'player',
        text: 'Enjoy, friend. We are all hungry in Camp 4.\nNow I must find breakfast. The Village has a\ndumpster, they say.',
      },
    },
  },
];
