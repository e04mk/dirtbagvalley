// Valley staff: the Mountain Room bartender (American) and the Mountain Shop clerk (French,
// from Chamonix). The clerk's `say` is spelled for a French voice so the accent survives.

import type { Npc, Dialogue } from '../schema';

export const bartender: Npc = {
  id: 'bartender',
  name: 'Bartender',
  sprite: 'npc_bartender',
  origin: 'Fresno, California',
  voice: 'bartender',
  places: [{ location: 'yosemite_lodge', x: 90, when: { phase: ['evening', 'night'] } }],
  barks: [
    { id: 'what', text: "What'll it be, hon?", say: "What'll it be, hon?" },
    { id: 'last_call', text: "Last call's at one.", say: "Last call's at one." },
    { id: 'chalk', text: 'You climbers tip in chalk.', say: 'You climbers tip in chalk.' },
    { id: 'shoes', text: 'No shoes, no service.', say: 'No shoes, no service.' },
  ],
  dialogue: 'bartender_chat_tab',
  chatter: [
    'bartender_chat_tab', 'bartender_chat_nigel', 'bartender_chat_smell', 'bartender_chat_rangers',
    'bartender_chat_degnans', 'bartender_chat_stonemasters',
  ],
};

export const shopClerk: Npc = {
  id: 'shop_clerk',
  name: 'Mountain Shop clerk',
  sprite: 'npc_shop_clerk',
  origin: 'Chamonix, France',
  voice: 'shop_clerk',
  places: [{ location: 'curry_village', x: 90, when: { phase: ['morning', 'afternoon', 'evening'] } }],
  barks: [
    { id: 'pump', text: 'Oh la la, ze pump!', say: 'Oh la la, ze pump!' },
    { id: 'nose', text: 'Ze Nose, magnifique!', say: 'Ze Nose, magnifique!' },
    { id: 'touch', text: 'You touch, you buy!', say: 'You touch, you buy!' },
    { id: 'rope', text: 'Ze rope is new. Not you.', say: 'Ze rope is new. Not you.' },
  ],
  dialogue: 'shop_clerk_chat_friend',
  chatter: [
    'shop_clerk_chat_friend', 'shop_clerk_chat_chamonix', 'shop_clerk_chat_shoes', 'shop_clerk_chat_rope',
    'shop_clerk_chat_loot',
  ],
};

function chat(id: string, speaker: string, say: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker, say, text } } };
}

export const staffDialogues: Dialogue[] = [
  chat('bartender_chat_tab', 'bartender', 'No tabs for climbers, hon.',
    'No tabs for climbers, hon. The last one paid me\nin carabiners. I have a drawer full of them.'),
  chat('bartender_chat_nigel', 'bartender', 'Brit says he is leaving.',
    "See the Brit? He's been 'about to leave for the\nNose' since July. Nice tipper, though."),
  chat('bartender_chat_smell', 'bartender', 'Sit by the door, hon.',
    "You're welcome here, hon. Just sit near the door.\nFor the airflow."),
  chat('bartender_chat_rangers', 'bartender', 'Rangers drink here too.',
    "Rangers drink here too, off duty. Don't tell\nthem where you slept. They know anyway."),
  chat('shop_clerk_chat_friend', 'shop_clerk', 'Fifty-five dollars, s\'il vous plaît.',
    'Zis Friend, she costs fifty-five dollars. You can\nlook. Looking is free. Touching is also free,\nbut I watch you.'),
  chat('shop_clerk_chat_chamonix', 'shop_clerk', 'In Chamonix, ze wine is warm.',
    'In Chamonix ze rock is cold and ze wine is warm.\nHere ze rock is warm and ze wine is in a box.\nTragique.'),
  chat('shop_clerk_chat_shoes', 'shop_clerk', 'Your shoes... totally dead.',
    'Your shoes, zey are... how you say... dead.\nResole or funeral, it is almost ze same price.'),
  chat('shop_clerk_chat_rope', 'shop_clerk', 'A rope is like marriage.',
    'A rope is like a marriage. Fifty metres of\ntrust, and one day, a core shot.'),
  chat('bartender_chat_degnans', 'bartender', 'Dumpster opens at nine.',
    "Degnan's closes at nine. Dumpster's open\nall night, though. Don't tell the deli\nI told you that."),
  chat('bartender_chat_stonemasters', 'bartender', 'Old-timers tell tall tales.',
    'Old-timers say the real legends climbed\nhere in the seventies. Every year the\nstory gets a little taller.'),
  chat('shop_clerk_chat_loot', 'shop_clerk', 'Booty gear for cash, oui?',
    'You bring me ze booty gear, I give you\ncash. No questions. It is America, no?'),
];
