// Lasse from Göteborg: a fellow Swede in Camp 4, cheap, reliable and obsessed with fika.
// His barks are spelled for the Swedish Piper voice so the accent survives (TASK 3.13).

import type { Npc, Dialogue } from '../schema';
import { withMenu } from './menu';

export const lasse: Npc = {
  id: 'lasse',
  name: 'Lasse',
  sprite: 'npc_lasse',
  origin: 'Göteborg, Sweden',
  voice: 'lasse',
  places: [{ location: 'camp4', x: 470 }],
  barks: [
    { id: 'fika', text: 'Hey! Fika?', say: 'Hey! Fika?' },
    { id: 'cold', text: 'Yesus, it is cold.', say: 'Yesus, it is cold.' },
    { id: 'camalot', text: 'Have you seen my Camalot?', say: 'Have you seen my Camalot?' },
    { id: 'bun', text: 'Have a cinnamon bun.', say: 'Have a cinnamon bun.' },
    // Context: the intro raven, the gender of the player, the evening fire, your beer.
    {
      id: 'raven', text: 'Your granola! It flies!', say: 'Your granola! It flies!',
      when: { flag: 'intro_raven_fled', notFlag: 'intro_done' },
    },
    { id: 'brother', text: 'Hey, brother! Fika?', say: 'Hey, brother! Fika?', when: { gender: 'm' } },
    { id: 'sister', text: 'Hey, sister! Fika?', say: 'Hey, sister! Fika?', when: { gender: 'f' } },
    {
      id: 'fire', text: 'Fire tonight. Sit!', say: 'Fire tonight. Sit!',
      when: { phase: ['evening', 'night'] },
    },
    { id: 'beer', text: 'Is that beer? Cheers!', say: 'Is that beer? Cheers!', when: { hasItem: 'beer' } },
    {
      id: 'bun_gone', text: 'My bun... gone.', say: 'My bun... gone.',
      when: { flag: 'lasse_fika_done' },
    },
  ],
  dialogue: 'lasse_talk',
  dialogueWhen: { notFlag: 'lasse_fika_done' },
  chatter: [
    'lasse_chat_fika', 'lasse_chat_mamma', 'lasse_chat_el_cap', 'lasse_chat_camalot', 'lasse_chat_rain',
    'lasse_chat_fee', 'lasse_chat_stonemasters',
  ],
  partner: {
    unlock: { minKarma: 10 },
    demand: { take: [{ item: 'granola_bar', n: 1 }] },
    demandText: 'Fika: one granola bar.',
    quirk: 'Slow on cruxes, but never drops a piece.',
    bringsRack: true,
    tier: 'normal',
    wallBonus: 0.03, // steady and careful, not fast
    wallCovers: ['small_rack', 'cams'], // the karma-side rack, so a wall isn't cam-gated
  },
  lends: [{ item: 'harness', minKarma: 8, days: 3 }],
};

export const lasseTalk: Dialogue = {
  id: 'lasse_talk',
  nodes: {
    start: {
      speaker: 'lasse',
      say: 'Hey, Swede! Fika?',
      text: 'Hey, a Swede! Finally someone who knows fika.\nI have coffee and one cinnamon bun. Mamma sent\nit from Göteborg. By mail. It is a little hard.',
      choices: [
        {
          text: 'Split it. Here, have my Top Ramen.',
          next: 'share',
          when: { hasItem: 'top_ramen', notFlag: 'lasse_fika_done' },
          effect: {
            take: [{ item: 'top_ramen', n: 1 }],
            hunger: -10, warmth: 5, karma: 3, dirtbag: 0, setFlag: 'lasse_fika_done',
          },
        },
        {
          text: 'Eat the whole bun. I owe you one.',
          next: 'gobble',
          when: { notFlag: 'lasse_fika_done' },
          effect: { hunger: -20, warmth: 5, karma: 0, dirtbag: 3, setFlag: 'lasse_fika_done' },
        },
        { text: 'What are you climbing?', next: 'climbing' },
        { text: 'Later, Lasse.', next: 'end' },
      ],
    },
    share: {
      speaker: 'lasse',
      text: 'You are a good person. My mamma would like you.\nShe would also say you look thin.',
    },
    gobble: {
      speaker: 'lasse',
      text: 'Oh. The whole bun. Okay. It is fine.\nIt is totally fine.\n(It is not fine.)',
    },
    climbing: {
      speaker: 'lasse',
      text: 'Nothing. I need a partner who is not crazy.\nEverybody here is crazy. Also my Camalot is\ngone. The blue one. Have you seen it?',
      choices: [
        { text: 'Crazy is the only way up El Cap.', next: 'crazy' },
        { text: 'Back', next: 'start' },
      ],
    },
    crazy: {
      speaker: 'player',
      text: 'Crazy, or very, very cold. Like home.',
    },
  },
};

function chat(id: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'lasse', say, text } } };
}

// Random chats once the fika question is settled (Npc.chatter), each ending in his menu.
const lasseChats: Dialogue[] = [
  chat('lasse_chat_fika', 'Ah, fika time.',
    'In Sweden we have fika at ten and at three.\nHere we have Top Ramen at whenever.\nIt is not the same.'),
  chat('lasse_chat_mamma', 'Mamma asks if I am eating.',
    "My mamma writes: 'Are you eating?' I write:\n'Yes.' It is not a lie. Ramen is eating."),
  chat('lasse_chat_el_cap', 'Yesus, maybe next year.',
    'Every night I look at El Cap and think: next\nyear. I have thought this for four years.'),
  chat('lasse_chat_camalot', 'Raven stole my blue Camalot.',
    'Still no blue Camalot. I think the raven has it.\nHe has a nest full of gear up there.'),
  chat('lasse_chat_rain', 'In Göteborg it always rains.',
    'In Göteborg it rains three hundred days a year.\nHere it never rains. I do not trust it.'),
  chat('lasse_chat_fee', 'Three dollars for dirt!',
    'Three dollars a night, for dirt.\nIn Sweden this would be a small\nscandal. Here it is only Tuesday.'),
  chat('lasse_chat_stonemasters', 'Crazy men in leather boots.',
    'They say the old climbers here soloed\nwalls in leather boots. Crazy men.\nI wear a helmet to get coffee.'),
];

export const lasseChatter: Dialogue[] = withMenu(lasseChats, 'lasse', [
  {
    key: 'hired',
    choice: {
      text: 'Climb with me today? (Fika for you)',
      when: { minKarma: 10, hasItem: 'granola_bar' },
      sim: { type: 'hire_partner' },
    },
    reply: 'Yes! I bring my rack, you bring the fika.\nIt is a deal. A Swedish deal.',
  },
  {
    key: 'lent',
    choice: { text: 'Can I borrow your harness?', when: { minKarma: 8 }, sim: { type: 'borrow', item: 'harness' } },
    reply: 'Of course. Three days. My mamma will know\nif you do not bring it back.',
  },
  {
    key: 'returned',
    choice: { text: 'Here is your harness back.', when: { hasItem: 'harness' }, sim: { type: 'return_item', item: 'harness' } },
    reply: 'Thank you. You are a good Swede. A rare thing\nin this valley.',
  },
  {
    key: 'traded',
    choice: {
      text: 'Two Top Ramen for your old backpack?',
      when: { hasItem: 'top_ramen', notFlag: 'lasse_traded' },
      effect: {
        take: [{ item: 'top_ramen', n: 2 }], give: [{ item: 'backpack', n: 1 }],
        karma: 0, dirtbag: 0, setFlag: 'lasse_traded',
      },
    },
    reply: 'Deal. It smells of herring. Do not ask.',
  },
]);
