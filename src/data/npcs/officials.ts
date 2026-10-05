// The people in uniform: a Valley ranger who patrols Camp 4, Ahwahnee security, and the YOSAR
// captain. All American, so `say` is plain English; the accent is in the voice.

import type { Npc, Dialogue } from '../schema';

export const ranger: Npc = {
  id: 'ranger',
  name: 'Ranger',
  sprite: 'npc_ranger',
  origin: 'Bakersfield, California',
  voice: 'ranger',
  roam: 120, // patrols up and down the sites
  places: [
    { location: 'camp4', x: 260, when: { phase: ['morning', 'afternoon'] } },
    { location: 'yosemite_village', x: 60, when: { phase: ['evening'] } },
  ],
  barks: [
    { id: 'box', text: 'Food in the box, pal.', say: 'Food in the box, pal.' },
    { id: 'limit', text: 'Seven nights max, folks.', say: 'Seven nights max, folks.' },
    { id: 'bear', text: 'Bear! Bear in camp!', say: 'Bear! Bear in camp!', when: { phase: ['evening', 'night'] } },
    { id: 'permit', text: 'Got your receipt, pal?', say: 'Got your receipt, pal?', when: { notFlag: 'today_camp4_settled' } },
    { id: 'morning', text: 'Rise and shine, campers.', say: 'Rise and shine, campers.', when: { phase: ['morning'] } },
  ],
  dialogue: 'ranger_chat_box',
  chatter: [
    'ranger_chat_box', 'ranger_chat_limit', 'ranger_chat_bears', 'ranger_chat_smell',
    'ranger_chat_fee', 'ranger_chat_sweep',
  ],
};

export const security: Npc = {
  id: 'security',
  name: 'Ahwahnee security',
  sprite: 'npc_security',
  origin: 'Merced, California',
  voice: 'security',
  roam: 60,
  places: [{ location: 'ahwahnee', x: 120 }],
  barks: [
    { id: 'guest', text: 'Are you a guest, sir?', say: 'Are you a guest, sir?', when: { gender: 'm' } },
    { id: 'guest_f', text: "Are you a guest, ma'am?", say: "Are you a guest, ma'am?", when: { gender: 'f' } },
    { id: 'sofa', text: 'Off the sofa, please.', say: 'Off the sofa, please.' },
    { id: 'chalk', text: 'Is that... chalk?', say: 'Is that... chalk?' },
  ],
  dialogue: 'security_chat_guest',
  chatter: ['security_chat_guest', 'security_chat_coffee', 'security_chat_dress'],
};

export const yosarCaptain: Npc = {
  id: 'yosar_captain',
  name: 'YOSAR captain',
  sprite: 'npc_yosar_captain',
  origin: 'Boulder, Colorado',
  voice: 'yosar_captain',
  places: [{ location: 'camp4', x: 590 }],
  barks: [
    { id: 'litter', text: 'Need strong backs tonight.', say: 'Need strong backs tonight.' },
    { id: 'radio', text: 'Radio check. Over.', say: 'Radio check. Over.' },
    { id: 'helmet', text: 'Helmet on, hero.', say: 'Helmet on, hero.' },
  ],
  dialogue: 'yosar_chat_join',
  chatter: ['yosar_chat_join', 'yosar_chat_rescue', 'yosar_chat_tourists'],
};

function chat(id: string, speaker: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker, say, text } } };
}

export const officialDialogues: Dialogue[] = [
  chat('ranger_chat_box', 'ranger', 'Lock the bear box, pal.',
    "Food goes in the box. Not in the tent, not in\nthe car, not in your pocket. The bears don't\nread signs, pal, but I do."),
  chat('ranger_chat_limit', 'ranger', 'Clock is ticking, folks.',
    "Seven nights, then you're out. I don't make the\nrules. Okay, I enforce them. Same thing."),
  chat('ranger_chat_bears', 'ranger', 'Bears love Buicks, pal.',
    'Had a bear open a Buick like a sardine can last\nnight. Took one cooler and a Bible. Left the Bible.'),
  chat('ranger_chat_smell', 'ranger', 'Smell ya from the road.',
    "You've been sleeping somewhere, pal. I can smell\nit's not a shower. Let's keep it legal, okay?"),
  chat('ranger_chat_fee', 'ranger', 'Three bucks, cash.',
    "Three dollars a night, every night.\nSeven nights, then you're on your\nown. Rules are rules, pal."),
  chat('ranger_chat_sweep', 'ranger', 'Sweep starts at nine.',
    'Boulder sweep starts at nine. Anybody\nnot in a paid site moves along.\nNo exceptions, not even Swedes.'),
  chat('security_chat_guest', 'security', 'Lounge is for paying guests.',
    'The Great Lounge is for guests. Guests have\nrooms. Rooms have showers. You see where I am\ngoing with this.'),
  chat('security_chat_coffee', 'security', 'Complimentary for guests only.',
    'The coffee is complimentary. For guests. You\nhave had four. I have been counting.'),
  chat('security_chat_dress', 'security', 'No harnesses at dinner.',
    'We have a dress code at dinner. Jacket for the\ngentlemen. No harness. Nobody has ever needed\nthat rule before you people.'),
  chat('yosar_chat_join', 'yosar_captain', 'We carry litters here.',
    'We camp here free, but we carry. Litters, day or\nnight. Show me you are a good person first, and\nyou can help.'),
  chat('yosar_chat_rescue', 'yosar_captain', 'Nose ledges at three a.m.',
    'Carried a guy off the Nose ledges at 3 a.m. He\nsaid thanks and asked if we had any beer.\nClimbers.'),
  chat('yosar_chat_tourists', 'yosar_captain', 'Sandals on the Mist Trail.',
    'Most rescues are tourists in sandals on the Mist\nTrail. The rest are you guys. Mostly you guys.'),
];
