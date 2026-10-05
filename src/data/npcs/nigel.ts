// Nigel, a bold Brit from Sheffield: Camp 4 by day, the Mountain Room Bar by night.
// His voice is northern English, so `say` is plain English; the accent is in the voice.

import type { Npc, Dialogue } from '../schema';
import { withMenu } from './menu';

export const nigel: Npc = {
  id: 'nigel',
  name: 'Nigel',
  sprite: 'npc_nigel',
  origin: 'Sheffield, England',
  voice: 'nigel',
  places: [
    { location: 'camp4', x: 530, when: { phase: ['morning', 'afternoon'] } },
    { location: 'yosemite_lodge', x: 180, when: { phase: ['evening', 'night'] } },
  ],
  barks: [
    { id: 'brew_m', text: "Brew's on, mate!", say: "Brew's on, mate!", when: { gender: 'm' } },
    { id: 'brew_f', text: "Brew's on, love!", say: "Brew's on, love!", when: { gender: 'f' } },
    { id: 'freezing', text: 'Bloody freezing, innit?', say: 'Bloody freezing, innit?' },
    { id: 'pint', text: 'Pint later?', say: 'Pint later, mate?', when: { phase: ['afternoon', 'evening'] } },
    { id: 'cheers_m', text: 'Cheers, mate.', say: 'Cheers, mate.', when: { gender: 'm' } },
    { id: 'cheers_f', text: 'Cheers, love.', say: 'Cheers, love.', when: { gender: 'f' } },
  ],
  dialogue: 'nigel_talk',
  dialogueWhen: { notFlag: 'met_nigel' },
  chatter: [
    'nigel_chat_nose', 'nigel_chat_tea', 'nigel_chat_runout', 'nigel_chat_pint', 'nigel_chat_weather',
    'nigel_chat_naday', 'nigel_chat_sweep',
  ],
  partner: {
    unlock: { flag: 'met_nigel', minDirtbag: 10 },
    demand: { take: [{ item: 'beer', n: 1 }] },
    demandText: 'A pint. Every time.',
    quirk: 'Fast, and takes risky shortcuts on cruxes.',
    bringsRack: true,
    tier: 'normal',
    wallBonus: 0.05, // bold and quick between placements
  },
  lends: [{ item: 'rope', minKarma: 5, days: 3 }],
};

function chat(id: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'nigel', say, text } } };
}

const nigelTalk: Dialogue = {
  id: 'nigel_talk',
  nodes: {
    start: {
      speaker: 'nigel',
      say: 'Ey up, lad!',
      text: "Ey up. Nigel, Sheffield. You're the Swede?\nGrand. Rule one of the Valley: the new lot buys\nthe first round.",
      choices: [
        {
          text: 'Here, have my beer.',
          next: 'thanks',
          when: { hasItem: 'beer' },
          effect: { take: [{ item: 'beer', n: 1 }], karma: 2, dirtbag: 0, setFlag: 'met_nigel' },
        },
        {
          text: 'Rule one in Sweden: never buy first.',
          next: 'cheeky',
          effect: { dirtbag: 1, karma: 0, setFlag: 'met_nigel' },
        },
      ],
    },
    thanks: {
      speaker: 'nigel',
      text: "Now THAT is a proper start. We'll get on,\nyou and me.",
    },
    cheeky: {
      speaker: 'nigel',
      text: "Ha! Cheeky. I like it. You're buying the\nsecond, then.",
    },
  },
};

const nigelChats: Dialogue[] = [
  chat('nigel_chat_nose', 'Nose in a day? Reet mad!',
    "They reckon some lass'll free the Nose in a day.\nIn a DAY. I can't free my car from the car park."),
  chat('nigel_chat_tea', 'Need a proper brew, lad.',
    "Proper tea, that's what this valley's missing.\nYanks put the milk in first. Or worse, ice."),
  chat('nigel_chat_runout', 'Bloody hell, placed one nut!',
    'Placed one nut in forty metres on Nutcracker\ntoday. Well, one and a half. Lost the half.'),
  chat('nigel_chat_pint', 'Mine is a pint, mate.',
    "Buy us a pint and I'll tell you where the good\nbooty is. Or don't, and I'll tell you anyway.\nI'm too honest. Wait, no I'm not."),
  chat('nigel_chat_weather', 'Where is the bloody drizzle?',
    "Sunshine every bloody day. Where's the drizzle?\nA man can't climb without drizzle. It's not\nnatural."),
  chat('nigel_chat_naday', 'Nose in a day? Ha!',
    "Some Yanks did the Nose in under a day.\nIn a DAY. Takes me a day just to find\nmy shoes in this tent."),
  chat('nigel_chat_sweep', 'Coppers are sweeping tonight!',
    "Rangers sweep the boulders tonight, so I\nhear. Best hide the tent, mate. Or don't.\nGreat view from the drunk tank."),
];

export const nigelDialogues: Dialogue[] = [nigelTalk, ...withMenu(nigelChats, 'nigel', [
  {
    key: 'hired',
    choice: {
      text: 'Climb with me today? (A pint for you)',
      when: { flag: 'met_nigel', minDirtbag: 10, hasItem: 'beer' },
      sim: { type: 'hire_partner' },
    },
    reply: "Brilliant. I'll bring the rack, you bring the\npint. We go fast and we don't look down.",
  },
  {
    key: 'lent',
    choice: { text: 'Lend us your rope, Nigel?', when: { minKarma: 5 }, sim: { type: 'borrow', item: 'rope' } },
    reply: "Three days. Don't core-shot it more than I have.",
  },
  {
    key: 'returned',
    choice: { text: 'Your rope, back in one piece.', when: { hasItem: 'rope' }, sim: { type: 'return_item', item: 'rope' } },
    reply: 'Ta. Mostly one piece. Good enough for me.',
  },
  {
    key: 'traded',
    choice: {
      text: 'A beer for your spare figure-eight?',
      when: { hasItem: 'beer', notFlag: 'nigel_traded' },
      effect: {
        take: [{ item: 'beer', n: 1 }], give: [{ item: 'belay_device', n: 1 }],
        karma: 0, dirtbag: 0, setFlag: 'nigel_traded',
      },
    },
    reply: "Done. It's a bit bent. So am I.",
  },
])];
