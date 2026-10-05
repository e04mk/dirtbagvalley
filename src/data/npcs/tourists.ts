// Tourists at Swan Slab: an American dad and a German hiker, each with a small hustle.
// The American says plain English (his voice is American); the German's `say` is spelled for
// a German voice, so the accent survives (TASK 3.13).

import type { Npc, Dialogue } from '../schema';

const daytime = { phase: ['morning' as const, 'afternoon' as const] };

export const touristUs: Npc = {
  id: 'tourist_us',
  name: 'Tourist dad',
  sprite: 'npc_tourist_us',
  origin: 'Columbus, Ohio',
  voice: 'tourist_us',
  places: [{ location: 'swan_slab', x: 248, when: daytime }],
  barks: [
    { id: 'tiny', text: 'Honey! Tiny climbers!', say: 'Honey! Tiny climbers!' },
    { id: 'guy', text: 'Is that a guy up there?', say: 'Is that a guy up there?', when: { gender: 'm' } },
    { id: 'lady', text: 'Is that a lady up there?', say: 'Is that a lady up there?', when: { gender: 'f' } },
    { id: 'potty', text: 'How do they go potty?', say: 'Jeepers, how do they go potty?' },
  ],
  dialogue: 'tourist_us_talk',
};

export const touristDe: Npc = {
  id: 'tourist_de',
  name: 'German tourist',
  sprite: 'npc_tourist_de',
  origin: 'Stuttgart, Germany',
  voice: 'tourist_de',
  places: [{ location: 'swan_slab', x: 292, when: daytime }],
  barks: [
    { id: 'dome', text: 'Is zis ze Half Dome?', say: 'Is zis ze Half Dome?' },
    { id: 'stone', text: 'Wery big stone, ja?', say: 'Wery big stone, ja?' },
    { id: 'toilet', text: 'Vere is ze toilet?', say: 'Vere is ze toilet?' },
  ],
  dialogue: 'tourist_de_talk',
};

export const touristDialogues: Dialogue[] = [
  {
    id: 'tourist_us_talk',
    nodes: {
      start: {
        speaker: 'tourist_us',
        say: 'How DO you go to the bathroom up there?',
        text: 'Say, you a climber? How DO you go to the\nbathroom up there? The wife wants to know.\nOkay, I want to know.',
        choices: [
          {
            text: 'The truth: in a bag, and you carry it.',
            next: 'truth',
            when: { notFlag: 'today_tourist_us_tipped' },
            effect: { money: 45, karma: 2, dirtbag: 0, setFlag: 'today_tourist_us_tipped' },
          },
          {
            text: 'Tell a wild story about a bear and a rope.',
            next: 'story',
            when: { notFlag: 'today_tourist_us_tipped' },
            effect: { money: 60, dirtbag: 3, karma: 0, setFlag: 'today_tourist_us_tipped' },
          },
          { text: 'Sorry, I have a slab to climb.', next: 'end' },
        ],
      },
      truth: {
        speaker: 'tourist_us',
        text: 'In a BAG? Honey, they carry it! Here, pal,\nhere, some change. God bless.',
      },
      story: {
        speaker: 'tourist_us',
        text: 'No way. NO way. The bear held the rope?\nHere, take sixty cents. Wait till the guys\nat work hear this.',
      },
    },
  },
  {
    id: 'tourist_de_talk',
    nodes: {
      start: {
        speaker: 'tourist_de',
        say: 'Excuse me! Is zis ze Half Dome?',
        text: 'Excuse me. Is zis ze Half Dome? In ze book\nit looks more... half.',
        choices: [
          {
            text: 'No, that is east. Let me show you the map.',
            next: 'helped',
            when: { notFlag: 'today_tourist_de_helped' },
            effect: { money: 30, karma: 3, dirtbag: 0, setFlag: 'today_tourist_de_helped' },
          },
          {
            text: 'Directions cost forty cents, my friend.',
            next: 'charged',
            when: { notFlag: 'today_tourist_de_helped' },
            effect: { money: 40, dirtbag: 2, karma: 0, setFlag: 'today_tourist_de_helped' },
          },
          { text: 'Yes. Very half. Enjoy.', next: 'end' },
        ],
      },
      helped: {
        speaker: 'tourist_de',
        text: 'Ah! Sank you. You are wery kind. Here, for a\ncoffee. In Germany we would have a sign for zis.',
      },
      charged: {
        speaker: 'tourist_de',
        text: 'Forty cents? In America everysing costs.\nGut. Here. Now, vere is ze Half Dome?',
      },
    },
  },
];
