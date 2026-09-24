// What the player says when looking at things in Camp 4 and at Swan Slab.
// One node each, spoken by the player with a light Swedish accent on screen.

import type { Dialogue } from '../schema';

// A look is a dialogue with a single player line; this keeps the list short to read.
function look(id: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'player', text } } };
}

export const lookDialogues: Dialogue[] = [
  look('look_camp4_sign',
    'Sunnyside Walk-In. Nobody calls it that.\nIt is Camp 4. Everybody knows. Even the bears.'),
  look('look_camp4_kiosk',
    'Three dollars a night, six people to a site.\nThe line starts before the sun. Seven nights,\nthen the rangers say goodbye.'),
  look('look_camp4_board',
    'PARTNER WANTED for the Nose. No flakes.\nFOR SALE: #3 Friend, $30, a little blood on it.\nRIDE to Bishop, share gas. LOST: blue Camalot.'),
  look('look_camp4_bearbox',
    'A steel bear box, full of dents. Here the bears\nopen cars like tins of sill. Food goes inside.'),
  look('look_camp4_fire',
    'A fire ring. Burned tape, a bent spoon.\nIt is cold. It is always cold.'),
  look('look_camp4_columbia',
    'Columbia Boulder. Midnight Lightning, with the\nchalk bolt. I will never climb it.\nMaybe tomorrow.'),
  look('look_swan_slab_cans',
    'Beer cans in the bushes. Five cents each at\nthe Village Store. This is my retirement plan.'),
  look('look_swan_slab_rock',
    'Swan Slab. Easy, and polished like a bathtub\nby thirty years of beginners. And me.'),
  look('look_swan_slab_tourists',
    'A family from somewhere flat. The father asks\nhow we go to the bathroom up there. Always.'),
];
