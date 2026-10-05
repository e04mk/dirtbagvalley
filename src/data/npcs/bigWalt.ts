// Big Walt, a wall rat on his 40th trip up El Cap: lives at Camp 4 year-round, next to a haul bag
// that has its own zip code. A top-tier wall partner (M3) who owns every piece of aid gear.

import type { Npc, Dialogue } from '../schema';
import { withMenu } from './menu';

export const bigWalt: Npc = {
  id: 'big_walt',
  name: 'Big Walt',
  sprite: 'npc_big_walt',
  origin: 'Cleveland, Ohio (by way of forty trips up El Cap)',
  voice: 'big_walt',
  places: [{ location: 'camp4', x: 610 }],
  barks: [
    { id: 'haul', text: 'Haul, haul, haul.', say: 'Haul, haul, haul.' },
    { id: 'forty', text: 'Forty times up that thing.', say: 'Forty times up that thing.' },
    { id: 'heavy', text: 'Rack is heavy? Good.', say: 'Rack is heavy? Good.' },
    { id: 'kid', text: 'Move it, kid.', say: 'Move it, kid.' },
    { id: 'pig', text: "Don't wake the pig.", say: "Don't wake the pig." },
  ],
  dialogue: 'big_walt_talk',
  dialogueWhen: { notFlag: 'met_big_walt' },
  chatter: [
    'walt_chat_pig', 'walt_chat_storms', 'walt_chat_dee', 'walt_chat_peaches', 'walt_chat_bivy',
    'walt_chat_cement', 'walt_chat_horror',
  ],
  partner: {
    unlock: { flag: 'met_big_walt', minDirtbag: 20 },
    demand: { hunger: 10 },
    demandText: 'You haul today. Every pitch.',
    quirk: 'Owns every piece of aid gear. Makes you haul the pig.',
    bringsRack: true,
    tier: 'top',
    wallBonus: 0.06,
    wallCovers: [
      'aiders', 'ascenders', 'haul_bag', 'double_rack', 'hooks', 'copperheads', 'beaks', 'rivet_hangers',
      'portaledge',
    ],
  },
  lends: [{ item: 'haul_bag', minKarma: 10, days: 5 }],
};

const bigWaltTalk: Dialogue = {
  id: 'big_walt_talk',
  nodes: {
    start: {
      speaker: 'big_walt',
      say: "Well, look who's here.",
      text: "Well, look who's here. Big Walt. That's my\nbag over there. Don't touch the bag. Everybody\ntouches the bag.",
      choices: [
        {
          text: 'I would never touch the bag.',
          next: 'trust',
          effect: { karma: 2, dirtbag: 0, setFlag: 'met_big_walt' },
        },
        {
          text: 'What is even in the bag?',
          next: 'nosy',
          effect: { dirtbag: 1, karma: 0, setFlag: 'met_big_walt' },
        },
      ],
    },
    trust: { speaker: 'big_walt', text: "Smart kid. That bag's been up El Cap more\ntimes than you've been climbing, probably." },
    nosy: { speaker: 'big_walt', text: 'Beaks, heads, a can of peaches, and my rules.\nYou earn the peaches on day three.' },
  },
};

function chat(id: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'big_walt', say, text } } };
}

const bigWaltChats: Dialogue[] = [
  chat('walt_chat_pig', 'Forty pounds of iron in that pig.',
    "Forty pounds of gear and a stove that barely\nworks. I've hauled it up El Cap more times\nthan I can count. It's basically family."),
  chat('walt_chat_storms', 'Three days in a frozen fly.',
    "I got caught in a storm on Zodiac in '81.\nThree days in a portaledge eating cold beans.\nNever again without a storm fly."),
  chat('walt_chat_dee', 'That Dee kid has no grit.',
    'Fast as anything, light as nothing. No haul bag,\nno peaches, no fun. Someday she will slow down\nand thank a pig like mine.'),
  chat('walt_chat_peaches', 'Forty summits, forty cans.',
    'I carry one can of peaches up every wall.\nEat it on the summit. Forty ascents, forty cans.\nDo not ask about the empties.'),
  chat('walt_chat_bivy', 'Ledge straps and granite, kid.',
    'A good ledge is a luxury up there. Most nights\nit is you, the ledge straps, and whatever you\ndid not drop that day.'),
  chat('walt_chat_cement', 'Sierra cement eats boots.',
    "Wet, heavy, boot-eating snow, that's Sierra\ncement. Got turned back twice by it before\nI learned to read the sky."),
  chat('walt_chat_horror', 'Heard the pig hit three times.',
    'Dropped it off Camp Six. Heard it hit\nthree times on the way down. Never\ndid find the peaches.'),
];

export const bigWaltDialogues: Dialogue[] = [bigWaltTalk, ...withMenu(bigWaltChats, 'big_walt', [
  {
    key: 'hired',
    choice: {
      text: 'Climb with me today? (You haul)',
      when: { flag: 'met_big_walt', minDirtbag: 20 },
      sim: { type: 'hire_partner' },
    },
    reply: "Good man. Rack's on the pig, pig's on your\nback. That's how it's always worked.",
  },
  {
    key: 'lent',
    choice: { text: 'Can I borrow your haul bag?', when: { minKarma: 10 }, sim: { type: 'borrow', item: 'haul_bag' } },
    reply: 'Five days. Bring her back in one piece,\nor bring me a better one.',
  },
  {
    key: 'returned',
    choice: { text: 'Here is your haul bag back.', when: { hasItem: 'haul_bag' }, sim: { type: 'return_item', item: 'haul_bag' } },
    reply: "Still smells like the wall. Good. That means\nyou used her right.",
  },
  {
    key: 'traded',
    choice: {
      text: 'Two beers for your spare hooks?',
      when: { hasItem: 'beer', notFlag: 'walt_traded' },
      effect: {
        take: [{ item: 'beer', n: 2 }], give: [{ item: 'hooks', n: 1 }],
        karma: 0, dirtbag: 0, setFlag: 'walt_traded',
      },
    },
    reply: 'Deal. Those hooks have seen more roofs than\nyou have seen weekends.',
  },
])];
