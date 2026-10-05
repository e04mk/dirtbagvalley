// Dee, a speed-climbing prodigy out of Bishop: trains at Swan Slab by day, Camp 4 by night.
// A top-tier wall partner (M3) - only she and Big Walt can climb Sea of Dreams with you.

import type { Npc, Dialogue } from '../schema';
import { withMenu } from './menu';

export const dee: Npc = {
  id: 'dee',
  name: 'Dee',
  sprite: 'npc_dee',
  origin: 'Bishop, California',
  voice: 'dee',
  places: [
    { location: 'swan_slab', x: 200, when: { phase: ['morning', 'afternoon'] } },
    { location: 'camp4', x: 445, when: { phase: ['evening', 'night'] } },
  ],
  barks: [
    { id: 'race', text: 'Race ya to the top.', say: 'Race ya to the top.' },
    { id: 'clean', text: 'Send it clean.', say: 'Send it clean.' },
    { id: 'no_falls', text: 'No falls today.', say: 'No falls today.' },
    { id: 'slow_m', text: "You're slow, brother.", say: "You're slow, brother.", when: { gender: 'm' } },
    { id: 'slow_f', text: "You're slow, sister.", say: "You're slow, sister.", when: { gender: 'f' } },
  ],
  dialogue: 'dee_talk',
  dialogueWhen: { notFlag: 'met_dee' },
  chatter: [
    'dee_chat_nose', 'dee_chat_weight', 'dee_chat_haul', 'dee_chat_topo', 'dee_chat_walt',
    'dee_chat_naday', 'dee_chat_loot',
  ],
  partner: {
    unlock: { flag: 'met_dee', minSkill: 60 },
    demand: { dirtbag: 0, karma: 0 },
    demandText: 'Nothing. Just do not slow me down.',
    quirk: 'Fast pitches, fewer days of food. Only climbs the hardest walls.',
    tier: 'top',
    wallBonus: 0.08,
    wallDaysSaved: 1,
  },
  lends: [{ item: 'ascenders', minKarma: 12, days: 3 }],
};

const deeTalk: Dialogue = {
  id: 'dee_talk',
  nodes: {
    start: {
      speaker: 'dee',
      say: 'You climbing, or talking?',
      text: "You climbing, or talking? I've got a route\nto run laps on. You look slow. Everybody looks\nslow from here.",
      choices: [
        {
          text: 'Watch me toprope this thing.',
          next: 'watched',
          effect: { dirtbag: 1, karma: 0, setFlag: 'met_dee' },
          sim: { type: 'climb_crag', crag: 'swan_slab' },
        },
        {
          text: 'I am not racing anyone. I am Swedish.',
          next: 'shrug',
          effect: { karma: 1, dirtbag: 0, setFlag: 'met_dee' },
        },
      ],
    },
    watched: { speaker: 'dee', text: 'Not bad. Still slow. Come find me when your\nskill catches up to your mouth.' },
    shrug: { speaker: 'dee', text: 'Suit yourself. Sweden. Cold there too, I heard.\nGood. Cold makes you fast.' },
  },
};

function chat(id: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'dee', say, text } } };
}

const deeChats: Dialogue[] = [
  chat('dee_chat_nose', 'Nose in a day. Watch me.',
    "Somebody's going to free the Nose in a day.\nMight be me. Might be someone better.\nProbably me."),
  chat('dee_chat_weight', 'Cut the tags off your shirt!',
    'Every ounce on your harness is a minute on the\nwall. I cut the tags off my shirts. I am not\njoking.'),
  chat('dee_chat_haul', 'Hauling is for suckers.',
    'I climb light and fast so I never touch a haul\nbag. Big Walt loves that bag. We do not agree\non much.'),
  chat('dee_chat_topo', 'Memorize every single pitch.',
    'I know every ledge on five routes by heart.\nYou should too. Guessing wastes daylight.'),
  chat('dee_chat_walt', 'Walt is slow as a glacier.',
    'Big Walt is slow as a glacier and twice as\nstubborn. Forty trips up El Cap. I will never\nbet against that guy.'),
  chat('dee_chat_naday', 'Someday I free the Nose.',
    'Someday, for real. Not this season.\nMaybe not this life. But someday,\nI free the Nose in a day.'),
  chat('dee_chat_loot', 'Booty cam! My rack now.',
    "Wedged tight in a crack, sling still\ntied on. Somebody's whole rack, one\npiece at a time. My rack now."),
];

export const deeDialogues: Dialogue[] = [deeTalk, ...withMenu(deeChats, 'dee', [
  {
    key: 'hired',
    choice: {
      text: 'Climb with me today?',
      when: { flag: 'met_dee', minSkill: 60 },
      sim: { type: 'hire_partner' },
    },
    reply: "Fine. Keep up if you can. I'm not waiting\nat every belay for you to catch your breath.",
  },
  {
    key: 'lent',
    choice: { text: 'Can I borrow your ascenders?', when: { minKarma: 12 }, sim: { type: 'borrow', item: 'ascenders' } },
    reply: 'Three days. Do not lose the cam on the\nfront one. I will notice.',
  },
  {
    key: 'returned',
    choice: { text: 'Here are your ascenders.', when: { hasItem: 'ascenders' }, sim: { type: 'return_item', item: 'ascenders' } },
    reply: "On time. Huh. Maybe you're not that slow.",
  },
  {
    key: 'traded',
    choice: {
      text: 'A can of beans for your old carabiner?',
      when: { hasItem: 'canned_beans', notFlag: 'dee_traded' },
      effect: {
        take: [{ item: 'canned_beans', n: 1 }], give: [{ item: 'carabiner', n: 1 }],
        karma: 0, dirtbag: 0, setFlag: 'dee_traded',
      },
    },
    reply: "Deal. I don't eat carbs before a send anyway.",
  },
])];
