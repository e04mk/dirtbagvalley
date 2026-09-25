// The parts of the camp strip that grow with what you own: the gear pile (strip_gear_0 to _4,
// each state including everything before it), the sleeping bag and the snack bag.
// All are full 320×56 layers already in their place, standing on the strip's ground line (row 46).
import { Layer } from './layer';
import { prop } from './scenery/props';

const WIDTH = 320;
const HEIGHT = 56;
const GROUND = 46;
const PILE_LEFT = 224; // the gear pile's spot at the right end of the strip (x 224-318)

/** Climbing shoes, chalk bag and beanie: the start kit, lying in a small heap. */
function startKit(layer: Layer): void {
  prop(layer, PILE_LEFT, GROUND - 6, 18, 7, (part) => {
    part.poly([[1, 6], [2, 2], [6, 2], [9, 5], [9, 6]], '#993399'); // one shoe
    part.poly([[8, 6], [9, 3], [13, 3], [16, 5], [16, 6]], '#993399'); // the other
  });
  layer.rect(PILE_LEFT + 2, GROUND - 1, 14, 1, '#333333'); // rubber soles
  prop(layer, PILE_LEFT + 18, GROUND - 8, 7, 9, (part) => { part.rect(1, 2, 5, 6, '#FFCC33'); part.rect(0, 1, 7, 1, '#663300'); });
  prop(layer, PILE_LEFT + 25, GROUND - 5, 10, 6, (part) => { part.ellipse(5, 4, 4, 3, '#339933'); part.rect(1, 4, 9, 1, '#006633'); });
}

/** A rope coil, lying flat as a ring with a loose end. */
function rope(layer: Layer): void {
  prop(layer, PILE_LEFT + 35, GROUND - 7, 16, 8, (part) => part.ellipse(8, 4, 7, 3, '#00CCCC'));
  layer.ellipse(PILE_LEFT + 43, GROUND - 3, 3, 1, '#009999');
  layer.rect(PILE_LEFT + 40, GROUND - 3, 7, 1, '#006666');
}

/** A rack of carabiners and nuts hanging on a sling from a tree stump. */
function rack(layer: Layer): void {
  prop(layer, PILE_LEFT + 51, GROUND - 22, 6, 23, (part) => part.rect(1, 1, 4, 21, '#663300'));
  layer.line(PILE_LEFT + 52, GROUND - 18, PILE_LEFT + 62, GROUND - 16, '#CC0000'); // the sling
  const pieces: [number, string][] = [[53, '#CCCCCC'], [55, '#FFCC00'], [57, '#CCCCCC'], [59, '#3366CC'], [61, '#CC0000']];
  for (const [x, colour] of pieces) {
    layer.rect(PILE_LEFT + x, GROUND - 16, 1, 4, colour);
    layer.px(PILE_LEFT + x, GROUND - 12, '#000000');
  }
}

/** The haul bag: a big tough red cylinder with a white stripe and straps. */
function haulBag(layer: Layer): void {
  prop(layer, PILE_LEFT + 62, GROUND - 22, 14, 23, (part) => {
    part.rect(1, 3, 12, 19, '#CC0000');
    part.rect(3, 1, 8, 2, '#990000');
  });
  layer.rect(PILE_LEFT + 63, GROUND - 12, 12, 2, '#FFFFFF');
  layer.rect(PILE_LEFT + 66, GROUND - 19, 1, 16, '#000000');
  layer.rect(PILE_LEFT + 72, GROUND - 19, 1, 16, '#000000');
}

/** The portaledge frame and water jugs: the big-wall pile is complete. */
function wallKit(layer: Layer): void {
  prop(layer, PILE_LEFT + 76, GROUND - 26, 19, 27, (part) => {
    part.rect(1, 1, 17, 2, '#888888'); // the portaledge, folded and leaning on its end
    part.rect(1, 1, 2, 25, '#888888');
    part.rect(16, 1, 2, 25, '#888888');
  });
  layer.rect(PILE_LEFT + 79, GROUND - 23, 13, 20, '#3366CC');
  for (const x of [PILE_LEFT + 77, PILE_LEFT + 86]) {
    prop(layer, x, GROUND - 10, 8, 11, (part) => { part.rect(1, 2, 6, 8, '#CCFFFF'); part.rect(2, 1, 4, 1, '#3366CC'); });
  }
}

// Each state adds one layer of stuff to the one before.
const GEAR_STEPS = [startKit, rope, rack, haulBag, wallKit];

export function gearPileStates(): Layer[] {
  return GEAR_STEPS.map((_, level) => {
    const layer = new Layer(WIDTH, HEIGHT);
    for (let step = 0; step <= level; step++) GEAR_STEPS[step](layer);
    return layer;
  });
}

/** The sleeping bag laid out where the tent goes (the tent, when owned, is drawn over it). */
export function sleepingBag(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  layer.rect(20, GROUND - 2, 34, 2, '#3366CC'); // a blue foam pad
  prop(layer, 22, GROUND - 7, 30, 6, (part) => part.ellipse(15, 3, 13, 2, '#CC3300'));
  layer.rect(26, GROUND - 6, 5, 3, '#FFCC99'); // the pillow: a stuff sack of clothes
  return layer;
}

/** The cheapo bag from the Village Store: thin and pink, in the same spot as the good bag. */
export function cheapoBag(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  layer.rect(20, GROUND - 2, 34, 2, '#3366CC'); // the same foam pad
  prop(layer, 22, GROUND - 5, 30, 4, (part) => part.rect(1, 1, 28, 2, '#FF66CC'));
  layer.rect(24, GROUND - 3, 24, 1, '#FFFF00'); // the zip
  layer.rect(26, GROUND - 6, 5, 2, '#FFCC99'); // the clothes-bag pillow
  return layer;
}

/** The army wool blanket spread on the same pad as the bags: olive drab, frayed, with a moth hole. */
export function woolBlanket(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  layer.rect(20, GROUND - 2, 34, 2, '#3366CC'); // the same foam pad
  prop(layer, 21, GROUND - 5, 32, 4, (part) => part.rect(1, 1, 30, 2, '#666633'));
  layer.rect(24, GROUND - 4, 26, 1, '#999966'); // the faded stripe
  layer.px(36, GROUND - 3, '#000000'); // moth hole
  layer.px(21, GROUND - 2, '#999966'); // frayed ends
  layer.px(52, GROUND - 4, '#999966');
  layer.rect(26, GROUND - 6, 5, 2, '#FFCC99'); // the clothes-bag pillow
  return layer;
}

/** The headlamp lying in the gap between the snack bag and the gear pile (x 216-223). */
export function headlamp(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  prop(layer, 215, GROUND - 5, 10, 6, (part) => {
    part.rect(1, 3, 8, 2, '#CC0000'); // the strap, lying flat
    part.rect(6, 1, 3, 3, '#888888'); // the boxy lamp
    part.rect(1, 1, 3, 2, '#FF6633'); // the flat battery
  });
  layer.px(223, GROUND - 3, '#FFFF66'); // lens
  return layer;
}

/** The backpack, leaning by the bear box (x 189-201), when you own one. */
export function backpack(open: boolean): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  prop(layer, 188, GROUND - 16, 14, 17, (part) => {
    part.rect(1, 3, 12, 13, '#CC3333');
    part.rect(2, 1, 10, 3, '#990000'); // the lid
  });
  layer.rect(191, GROUND - 7, 8, 5, '#990000'); // front pocket
  if (open) {
    // Unzipped by a raven: the lid flopped open, the zip gaping, food spilled on the ground.
    layer.rect(190, GROUND - 13, 10, 2, '#000000');
    layer.px(193, GROUND - 14, '#CCCCCC'); // the zip pull
    prop(layer, 200, GROUND - 4, 7, 5, (part) => part.rect(1, 1, 5, 3, '#3366CC')); // a granola bar
    layer.px(208, GROUND - 1, '#CC9966'); // crumbs
    layer.px(210, GROUND - 1, '#CC9966');
    layer.px(186, GROUND - 1, '#CC9966');
  } else {
    layer.line(190, GROUND - 12, 199, GROUND - 9, '#000000'); // bungee cord
  }
  return layer;
}

/** The snack bag on the ground next to the bear box (the chipmunks' target when it is not inside). */
export function snackBag(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  prop(layer, 202, GROUND - 12, 12, 13, (part) => {
    part.rect(1, 3, 10, 9, '#CC9966');
    part.rect(4, 1, 4, 2, '#996633'); // the twisted top
  });
  layer.rect(204, GROUND - 7, 6, 1, '#996633');
  return layer;
}
