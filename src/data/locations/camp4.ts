// Camp 4, the hub: two screens from the walk-in sign (west) to the YOSAR site (east).
// Hotspot boxes are location-wide, top-left based, and sit on the artist's landmarks (groundY 158).

import type { Location } from '../schema';
import { strings } from '../strings';
import { introHotspots } from './intro';

export const camp4: Location = {
  id: 'camp4',
  name: strings.loc_camp4,
  mapName: 'Camp 4',
  mapX: 120,
  mapY: 72,
  screens: 2,
  bg: ['bg_camp4_0', 'bg_camp4_1'],
  bgNight: ['bg_camp4_0_night', 'bg_camp4_1_night'],
  groundY: 158,
  exits: [{ side: 'right', to: 'swan_slab', toScreen: 0 }],
  // Northside Drive runs right past the walk-in sign on the front screen.
  ambience: [{ sound: 'cars', x: 40 }],
  props: [
    { gfx: 'fx_campfire', x: 183, y: 145, anim: 'burn' },
    // The intro raven: first on the picnic table, then on the far bear box (see intro.ts).
    { gfx: 'animal_raven', x: 116, y: 133, anim: 'peck', when: { notFlag: 'intro_raven_fled' } },
    {
      gfx: 'animal_raven', x: 586, y: 129, anim: 'peck',
      when: { flag: 'intro_raven_fled', notFlag: 'intro_done' },
    },
  ],
  hotspots: [
    ...introHotspots,
    // Screen 0: the entrance, the board and the sites by Northside Drive.
    {
      // The fee is paid here too: the rules and the fee slot are posted on the sign.
      id: 'camp4_sign',
      name: 'Sunnyside Walk-In sign',
      x: 4, y: 126, w: 64, h: 32,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_sign' },
        {
          verb: 'buy', label: 'Pay for a night ($3)',
          cost: { money: 300 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_settled' },
          effect: { karma: 1, dirtbag: 0, setFlag: 'today_camp4_settled', tally: 'nights_paid', paysNight: true, setCamp: 'camp4' },
        },
        {
          verb: 'use', label: 'Squat without paying',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_settled' },
          effect: { dirtbag: 3, karma: 0, heat: 8, setFlag: 'today_camp4_settled', tally: 'nights_squatted', setCamp: 'camp4' },
        },
        {
          verb: 'use', label: 'Slap a sticker on it',
          when: { notFlag: 'camp4_sign_stickered' },
          effect: { dirtbag: 2, karma: 0, heat: 3, setFlag: 'camp4_sign_stickered' },
        },
      ],
    },
    {
      id: 'camp4_board',
      name: 'Bulletin board',
      x: 70, y: 128, w: 34, h: 30,
      actions: [
        { verb: 'look', label: 'Read the notes', dialogue: 'look_camp4_board' },
        // Big walls (M3): the goal board. Picks which wall's checklist and multiplier count.
        { verb: 'use', label: 'Check the wall goals', opens: 'goals' },
        { verb: 'buy', label: 'Buy used gear off the board', store: 'camp4_board' },
        { verb: 'give', label: 'Sell booty gear on the board', store: 'camp4_board' },
        {
          verb: 'use', label: 'Pin up a lost-and-found note',
          when: { notFlag: 'camp4_board_note' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'camp4_board_note' },
        },
        {
          verb: 'take', label: 'Tear off a free-food ad',
          when: { notFlag: 'camp4_board_food' },
          effect: {
            dirtbag: 2, karma: 0, give: [{ item: 'top_ramen', n: 1 }],
            setFlag: 'camp4_board_food',
          },
        },
      ],
    },
    {
      // Slacklining started in Camp 4 in the 1980s; between two trees is exactly where it lives.
      id: 'camp4_slackline',
      name: 'Slackline',
      x: 120, y: 146, w: 50, h: 20,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_slackline' },
        {
          verb: 'use', label: 'Walk the line for laughs',
          when: { phase: ['afternoon', 'evening'], notFlag: 'today_camp4_slackline' },
          effect: {
            dirtbag: 2, karma: 0, setFlag: 'today_camp4_slackline',
            // A comic tumble now and then; never worse than a scrape and a chill.
            chance: [{ p: 0.25, effect: { hunger: 8, warmth: -3 } }],
          },
        },
        {
          verb: 'use', label: 'Cheer someone else on instead',
          when: { phase: ['afternoon', 'evening'], notFlag: 'today_camp4_slackline' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'today_camp4_slackline' },
        },
      ],
    },
    {
      id: 'camp4_fire',
      name: 'Fire ring',
      x: 178, y: 148, w: 23, h: 10,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_fire' },
        {
          // Last night's party left its cans. Picking them up is cleaning and income at once.
          verb: 'take', label: "Pick up last night's cans",
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_cans' },
          effect: {
            give: [{ item: 'empty_can', n: 14 }], karma: 1, dirtbag: 0, setFlag: 'today_camp4_cans',
          },
        },
        {
          verb: 'give', label: 'Chip in a quarter for firewood',
          cost: { money: 25, phase: 1 },
          when: { phase: ['evening', 'night'], notFlag: 'today_fire' },
          effect: { warmth: 15, karma: 2, dirtbag: 0, setFlag: 'today_fire' },
        },
        {
          // Gathering firewood is banned in the Valley, which is the point.
          verb: 'take', label: 'Scrounge sticks by the talus',
          cost: { phase: 1 },
          when: { phase: ['evening', 'night'], notFlag: 'today_fire' },
          effect: { warmth: 15, dirtbag: 2, karma: 0, heat: 5, setFlag: 'today_fire' },
        },
      ],
    },
    {
      // The box labelled BEAR in the art.
      id: 'camp4_bearbox',
      name: 'Bear box',
      x: 230, y: 141, w: 28, h: 17,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_bearbox' },
        {
          verb: 'use', label: 'Latch the lid someone left open',
          when: { notFlag: 'today_camp4_latched' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'today_camp4_latched' },
        },
        {
          verb: 'take', label: "Borrow from a stranger's box",
          when: { notFlag: 'today_camp4_box_raided' },
          effect: {
            dirtbag: 3, karma: 0, heat: 4, give: [{ item: 'top_ramen', n: 1 }],
            setFlag: 'today_camp4_box_raided',
          },
        },
      ],
    },
    {
      // The orange dome tent: a party off on a wall pays someone to keep the ravens out.
      id: 'camp4_site_sitting',
      name: 'Orange dome tent',
      x: 284, y: 137, w: 34, h: 21,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_site_sitting' },
        {
          verb: 'use', label: 'Guard their site from ravens',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_sitting' },
          effect: { money: 100, karma: 2, dirtbag: 0, setFlag: 'today_camp4_sitting' },
        },
        {
          verb: 'use', label: 'Guard it, and eat their Pringles',
          cost: { phase: 1 },
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_sitting' },
          effect: { money: 100, hunger: -12, dirtbag: 2, karma: 0, setFlag: 'today_camp4_sitting' },
        },
      ],
    },
    // Screen 1: Columbia Boulder, the falls and the YOSAR site.
    {
      id: 'camp4_columbia',
      name: 'Columbia Boulder',
      x: 342, y: 118, w: 77, h: 40,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_columbia' },
        {
          verb: 'climb', label: 'Try Midnight Lightning',
          cost: { phase: 1 },
          effect: { skill: 1, hunger: 10, dirtbag: 1, karma: 0 },
        },
        {
          // Tourists come to see the famous boulder and always ask the same question.
          verb: 'talk', label: 'Tell the gawkers how we poop up there',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_gawkers' },
          effect: { money: 100, karma: 1, dirtbag: 0, setFlag: 'today_camp4_gawkers' },
        },
        {
          verb: 'talk', label: 'Charge the gawkers for the legend',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_gawkers' },
          effect: { money: 140, dirtbag: 2, karma: 0, setFlag: 'today_camp4_gawkers' },
        },
        {
          // Boulder camping: a cave under the talus. Settles the night, but it is cold and the
          // rangers know the spot (campNights in area.ts adds the cost).
          verb: 'sleep', label: 'Sleep in a cave under the boulders',
          when: { phase: ['evening', 'night'], notFlag: 'today_camp4_settled' },
          effect: { setCamp: 'camp4_boulders', setFlag: 'today_camp4_settled', dirtbag: 2, karma: 0 },
        },
        {
          verb: 'use', label: 'Spot a nervous tourist',
          when: { phase: ['morning', 'afternoon'], notFlag: 'today_camp4_spotted' },
          effect: { karma: 2, dirtbag: 0, setFlag: 'today_camp4_spotted' },
        },
        {
          // A short session by headlamp; capped at a day, unlike the daylight problem above.
          verb: 'climb', label: 'Boulder by headlamp',
          cost: { phase: 1 },
          when: { phase: ['night'], hasItem: 'headlamp', notFlag: 'today_camp4_columbia_night' },
          effect: { skill: 1, hunger: 8, dirtbag: 0, karma: 0, setFlag: 'today_camp4_columbia_night' },
        },
      ],
    },
    {
      // The YOSAR site: Search and Rescue volunteers camp here legally, on call day and night.
      id: 'camp4_yosar',
      name: 'YOSAR site',
      x: 546, y: 126, w: 38, h: 32,
      actions: [
        { verb: 'look', label: 'Look', dialogue: 'look_camp4_yosar' },
        {
          verb: 'use', label: 'Volunteer: carry a litter for YOSAR',
          cost: { phase: 1 },
          when: { minKarma: 15, notFlag: 'yosar_member' },
          effect: { karma: 4, dirtbag: 0, setFlag: 'yosar_member', tally: 'yosar_callouts' },
        },
        {
          verb: 'sleep', label: 'Sleep at the YOSAR site',
          when: { flag: 'yosar_member', phase: ['evening', 'night'], notFlag: 'today_camp4_settled' },
          effect: { setCamp: 'yosar_site', setFlag: 'today_camp4_settled', karma: 0, dirtbag: 0 },
        },
      ],
    },
  ],
};
