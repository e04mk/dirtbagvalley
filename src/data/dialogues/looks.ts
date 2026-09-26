// What the player says when looking at things in Camp 4, at Swan Slab, in the Village and
// in the camp strip.
// One node each, spoken by the player with a light Swedish accent on screen.

import type { Dialogue } from '../schema';

// A look is a dialogue with a single player line; this keeps the list short to read.
function look(id: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'player', text } } };
}

export const lookDialogues: Dialogue[] = [
  look('look_camp4_sign',
    'Sunnyside Walk-In. Nobody calls it that.\nIt is Camp 4. Three dollars a night, seven nights,\nsix people to a site. Even the bears know.'),
  look('look_camp4_board',
    'PARTNER WANTED for the Nose. No flakes.\nFOR SALE: wool blanket, $3, only a few moths.\nRIDE to Bishop, share gas. LOST: blue Camalot.'),
  look('look_camp4_bearbox',
    'A steel bear box, full of dents. Here the bears\nopen cars like tins of herring. Food goes inside.'),
  look('look_camp4_fire',
    'A fire ring. Burned tape, a bent spoon.\nIt is cold. It is always cold.'),
  look('look_camp4_site_sitting',
    'An orange tent. The owners are on El Cap for a\nweek. The note says: WATCH FOR RAVENS. 60 CENTS.'),
  look('look_camp4_columbia',
    'Columbia Boulder. Midnight Lightning, with the\nchalk bolt. I will never climb it.\nMaybe tomorrow.'),
  look('look_camp4_slackline',
    'A slackline strung between two pines.\nEveryone falls at least once. It is oddly\nthe most honest thing in this whole camp.'),
  look('look_swan_slab_cans',
    'Beer cans in the bushes. Five cents each at\nthe Village Store. This is my retirement plan.'),
  look('look_swan_slab_rock',
    'Swan Slab. Easy, and polished like a bathtub\nby thirty years of beginners. And me.'),
  look('look_village_store_door',
    'The Village Store. Food, beer, sleeping bags, and\nprices for people with a car and a credit card.'),
  look('look_village_recycling',
    'The recycling point. Five cents a can. Tourists\nthrow away money, and I pick it up.'),
  look('look_village_tourists',
    'Tourists with carts full of marshmallows. They\nlook at me like I am a bear with a beanie.'),
  look('look_village_visitor_center',
    'The Visitor Center. The rangers post tomorrow\'s\nweather here. Also my face, maybe, one day.'),
  look('look_camp4_yosar',
    'The YOSAR site. Search and Rescue camp here for\nfree, if they carry the litters. A legal bed.\nA real bed. Well, a real patch of dirt.'),
  look('look_degnans_door',
    "Degnan's Deli. Sandwiches as big as my head,\nand four dollars fifty. I can only look."),
  look('look_degnans_dumpster',
    'The dumpster behind Degnan\'s. It smells of old\nmayonnaise and opportunity. Bears like it too.'),
  // The camp strip
  look('look_strip_tent',
    'My sleeping spot. A pad, a rock under the pad,\nand the stars. Very romantic. Very cold.'),
  look('look_strip_fire',
    'My little fire. It is small, but it is mine.'),
  look('look_strip_bearbox',
    'The bear box. Food in here is safe. Food out\nthere belongs to the chipmunks.'),
  look('look_strip_snacks',
    'The snack bag. Everything I own that I can eat.\nThe chipmunks have done the same inventory.'),
  look('look_strip_gear',
    'My gear pile. One day it will be big enough\nfor El Cap.'),
];
