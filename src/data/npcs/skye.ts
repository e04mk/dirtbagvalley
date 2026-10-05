// Skye, a stoner Californian who lives at Columbia Boulder and forgets things at random.
// Slow and low; the voice is American, so `say` is plain English with long vowels.

import type { Npc, Dialogue } from '../schema';
import { withMenu } from './menu';

export const skye: Npc = {
  id: 'skye',
  name: 'Skye',
  sprite: 'npc_skye',
  origin: 'Santa Cruz, California',
  voice: 'skye',
  // x=455: just past Columbia Boulder's hotspot box (342-419) and clear of the YOSAR site's
  // (490-578), so her own box (and roam) never sits inside either and loses the tie in hotspots.ts.
  places: [{ location: 'camp4', x: 455, when: { phase: ['morning', 'afternoon', 'evening'] } }],
  barks: [
    { id: 'gnarly', text: 'Duuude... so gnarly.', say: 'Duuuude! That is, like, so gnarly!' },
    { id: 'chipmunks', text: 'Whoa. Chipmunks, man.', say: 'Whoaaa! Chipmunks, man! Radicaaal!' },
    { id: 'sending', text: 'Totally sending it.', say: 'Duuuude! Totally sending it, bro!' },
    { id: 'radical_m', text: 'Radical, bro.', say: 'Radicaaal, bro!' },
    { id: 'radical_f', text: 'Radical, sister.', say: 'Radicaaal, sister!' },
  ],
  dialogue: 'skye_talk',
  dialogueWhen: { notFlag: 'met_skye' },
  chatter: [
    'skye_chat_boulder', 'skye_chat_ledge', 'skye_chat_chipmunk', 'skye_chat_forgot', 'skye_chat_ikea',
    'skye_chat_sweep', 'skye_chat_degnans',
  ],
  partner: {
    unlock: { flag: 'met_skye' },
    demand: { money: -100 },
    demandText: 'A dollar for gas, man.',
    quirk: 'Brings a portaledge, forgets something at random.',
    bringsRack: true,
    tier: 'normal',
    wallBonus: -0.02, // spacey; makes up for it by hauling the portaledge
    wallCovers: ['portaledge'],
  },
  lends: [{ item: 'backpack', minKarma: 3, days: 4 }],
};

function chat(id: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'skye', say, text } } };
}

const skyeTalk: Dialogue = {
  id: 'skye_talk',
  nodes: {
    start: {
      speaker: 'skye',
      say: 'Whoaaa, dude! Hey, man!',
      text: "Whoa. Hey. I'm Skye. I live here. Like, on\nthis boulder. Spiritually. Want some trail mix?\nIt's mostly raisins now.",
      choices: [
        {
          text: 'Share my granola with you.',
          next: 'shared',
          when: { hasItem: 'granola_bar' },
          effect: { take: [{ item: 'granola_bar', n: 1 }], karma: 2, dirtbag: 0, setFlag: 'met_skye' },
        },
        {
          text: 'Eat the good bits out of the trail mix.',
          next: 'picked',
          effect: { hunger: -5, dirtbag: 2, karma: 0, setFlag: 'met_skye' },
        },
      ],
    },
    shared: { speaker: 'skye', text: "Dude. That's, like, so generous. You're good\npeople. Swedish people. Good Swedish people." },
    picked: { speaker: 'skye', text: 'You took all the M&Ms. Respect, man. Total\ndirtbag move.' },
  },
};

const skyeChats: Dialogue[] = [
  chat('skye_chat_boulder', 'Time is, like, a construct, man.',
    "I've been on this one problem for, like, three\nweeks? Or days. Time is kind of a construct here."),
  chat('skye_chat_ledge', 'Hammock for the sky, duuude.',
    "I've got a portaledge, man. It's like a hammock\nbut for the sky. Mostly it lives in my van."),
  chat('skye_chat_chipmunk', 'Chipmunks have tiny hands, brooo.',
    "The chipmunks took my trail mix. It's cool.\nThey need it more. They have, like, tiny hands."),
  chat('skye_chat_forgot', 'Lost my shoes again, maaan.',
    'I left my shoes at the base of the Column. Or\nmy other shoes. I have a lot of left shoes.'),
  chat('skye_chat_ikea', 'Flat-pack portaledge, duuuude!',
    "Sweden, right? Where IKEA lives? Could you build\nme a portaledge with one of those little keys?"),
  chat('skye_chat_sweep', 'Heavy baaad vibes tonight, man.',
    'Heard the rangers are sweeping tonight.\nBad vibes. Very bad vibes, man.'),
  chat('skye_chat_degnans', 'Recycled dumpster buffet, duuude.',
    "It's like a whole buffet after close.\nKarma points if you, like, ask first,\nthough. Good karma, man."),
];

export const skyeDialogues: Dialogue[] = [skyeTalk, ...withMenu(skyeChats, 'skye', [
  {
    key: 'hired',
    choice: {
      text: 'Climb with me today? ($1 for gas)',
      when: { flag: 'met_skye', minMoney: 100 },
      sim: { type: 'hire_partner' },
    },
    reply: "Stoked! I'll bring my rack. Most of it.\nProbably. Let's find out at the base, dude.",
  },
  {
    key: 'lent',
    choice: { text: 'Can I borrow your backpack?', when: { minKarma: 3 }, sim: { type: 'borrow', item: 'backpack' } },
    reply: 'Totally. Keep it four days. Or, like,\nwhenever. No. Four. My mom says boundaries.',
  },
  {
    key: 'returned',
    choice: { text: 'Here is your backpack.', when: { hasItem: 'backpack' }, sim: { type: 'return_item', item: 'backpack' } },
    reply: 'Whoa, you brought it back? Nobody brings stuff\nback. You are, like, a legend.',
  },
  {
    key: 'traded',
    choice: {
      text: 'My granola bar for your old harness?',
      when: { hasItem: 'granola_bar', notFlag: 'skye_traded' },
      effect: {
        take: [{ item: 'granola_bar', n: 1 }], give: [{ item: 'harness', n: 1 }],
        dirtbag: 2, karma: 0, setFlag: 'skye_traded',
      },
    },
    reply: "Deal, dude. It's a little frayed. So is\neverything. So are we, man.",
  },
])];
