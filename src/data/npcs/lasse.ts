// Lasse from Göteborg: a fellow Swede in Camp 4, cheap, reliable and obsessed with fika.
// His barks are spelled for the Swedish Piper voice so the accent survives (TASK 3.13).

import type { Npc, Dialogue } from '../schema';

export const lasse: Npc = {
  id: 'lasse',
  name: 'Lasse',
  sprite: 'npc_lasse',
  origin: 'Göteborg, Sweden',
  voice: 'lasse',
  places: [{ location: 'camp4', x: 470 }],
  barks: [
    { id: 'fika', text: 'Hey! Fika?', say: 'Hej! Fiika?' },
    { id: 'cold', text: 'Yesus, it is cold.', say: 'Jeesus, itt is kåld.' },
    { id: 'camalot', text: 'Have you seen my Camalot?', say: 'Hävv ju siin maj kamalått?' },
    { id: 'bun', text: 'Have a cinnamon bun.', say: 'Hävv a sinnamon bann.' },
    // Context: the intro raven, the gender of the player, the evening fire, your beer.
    {
      id: 'raven', text: 'Your granola! It flies!', say: 'Jor granola! Itt flajs!',
      when: { flag: 'intro_raven_fled', notFlag: 'intro_done' },
    },
    { id: 'brother', text: 'Hey, brother! Fika?', say: 'Hej, broder! Fiika?', when: { gender: 'm' } },
    { id: 'sister', text: 'Hey, sister! Fika?', say: 'Hej, sister! Fiika?', when: { gender: 'f' } },
    {
      id: 'fire', text: 'Fire tonight. Sit!', say: 'Fajer tunajt. Sitt!',
      when: { phase: ['evening', 'night'] },
    },
    { id: 'beer', text: 'Is that beer? Cheers!', say: 'Is datt bir? Tjiers!', when: { hasItem: 'beer' } },
    {
      id: 'bun_gone', text: 'My bun... gone.', say: 'Maj bann... gånn.',
      when: { flag: 'lasse_fika_done' },
    },
  ],
  dialogue: 'lasse_talk',
  // Provisional until partners are designed in M2.
  partner: {
    unlock: { minKarma: 10 },
    demand: 'Fika every morning: coffee or something sweet.',
    quirk: 'Slow on cruxes, but never drops a piece.',
  },
};

export const lasseTalk: Dialogue = {
  id: 'lasse_talk',
  nodes: {
    start: {
      speaker: 'lasse',
      say: 'Hej! Svedd?',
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
