// Clothing patterns and carried things for the people generator: plaid, stripes, Hawaiian
// flowers, a zip or yoke, fanny packs, camcorders, maps, backpacks and glasses.
import type { Layer } from '../layer';
import { seededRandom, randomInt } from '../random';

export type Extras = {
  plaid?: string; // a check pattern over the shirt
  stripes?: string; // Breton stripes
  flowers?: string[]; // a Hawaiian shirt: specks of these colours
  yoke?: string; // a band across the shoulders (Lasse's Norwegian-ish sweater)
  zip?: string; // a zip down the front of a fleece
  fannyPack?: string;
  camcorder?: boolean; // held up to the face
  map?: boolean; // held open in front
  backpack?: { colour: string; flap: string };
  glasses?: boolean;
  cheeks?: boolean; // pink sunburnt cheeks
  tieDye?: string[]; // a tie-dye tee: big blotches of these colours
  belt?: string;
  badge?: boolean; // a ranger's gold badge on the chest
  shades?: boolean; // sunglasses
  mustache?: string;
  mug?: boolean; // a mug of tea in the hand
  apron?: string; // a bar apron over the lower shirt
  logo?: string; // a small print on a T-shirt's chest (the Chamonix T-shirt)
  binoculars?: boolean; // held up to the eyes, aimed up at the wall
  crashPad?: string; // a bouldering pad carried on the back
  seed?: number;
};

/** Paints a pattern over the shirt's filled pixels, then the yoke, zip and fanny pack on top. */
export function decorateShirt(layer: Layer, extras: Extras, left: number, top: number, width: number, height: number): void {
  const random = seededRandom(extras.seed ?? 3);
  layer.forEachFilled((x, y) => {
    if (extras.plaid && (x % 3 === 0 || y % 3 === 0)) layer.px(x, y, extras.plaid);
    if (extras.stripes && (y - top) % 2 === 1) layer.px(x, y, extras.stripes);
    if (extras.flowers && random() < 0.22) layer.px(x, y, extras.flowers[randomInt(random, extras.flowers.length)]);
    if (extras.tieDye && random() < 0.55) layer.px(x, y, extras.tieDye[randomInt(random, extras.tieDye.length)]);
  });
  if (extras.yoke) layer.rect(left, top + 2, width, 2, extras.yoke);
  if (extras.zip) layer.rect(left + width - 2, top + 1, 1, height - 1, extras.zip);
  if (extras.fannyPack) layer.rect(left, top + height - 2, width + 2, 2, extras.fannyPack);
  if (extras.logo) layer.rect(left + width - 2, top + 2, 2, 3, extras.logo); // on the chest, in front of the arm
  if (extras.belt) layer.rect(left, top + height - 1, width, 1, extras.belt);
  if (extras.badge) layer.px(left + width - 2, top + 2, '#FFCC00');
}

/** A white mug of tea held at the hand, with a dark brew showing at the top. */
export function drawMug(layer: Layer, handX: number, handY: number): void {
  layer.rect(handX + 2, handY - 1, 3, 3, '#FFFFFF');
  layer.px(handX + 5, handY, '#FFFFFF'); // handle
}

/** Face details that go over the finished head: shades and a moustache. */
export function drawFaceExtras(frame: Layer, extras: Extras, headLeft: number, headTop: number): void {
  if (extras.shades) frame.rect(headLeft + 5, headTop + 4, 4, 1, '#000000');
  if (extras.mustache) frame.rect(headLeft + 7, headTop + 7, 2, 1, extras.mustache);
}

/**
 * A backpack behind the shoulders: a tall, 4 px deep block with a darker flap on top and a
 * pocket seam near the bottom, so it reads as its own shape at 1x rather than a thin strip.
 */
export function drawBackpack(layer: Layer, extras: Extras, torsoLeft: number, torsoTop: number, torsoHeight: number): void {
  if (!extras.backpack) return;
  const height = torsoHeight + 3; // taller than the torso — the pack rides above the shoulder and hangs below it
  layer.rect(torsoLeft - 4, torsoTop, 4, height, extras.backpack.colour);
  layer.rect(torsoLeft - 4, torsoTop, 4, 2, extras.backpack.flap); // the top flap
  layer.rect(torsoLeft - 3, torsoTop + height - 3, 2, 2, extras.backpack.flap); // a lower pocket seam
}

/** Big binoculars held at the eyes, tilted up toward the wall. */
export function drawBinoculars(layer: Layer, centreX: number, headTop: number): void {
  layer.rect(centreX + 6, headTop + 3, 3, 3, '#333333');
  layer.rect(centreX + 8, headTop + 1, 2, 3, '#333333'); // the barrels, pointing up
}

/** A crash pad on the back: a big folded foam block. */
export function drawCrashPad(layer: Layer, colour: string, torsoLeft: number, torsoTop: number): void {
  layer.rect(torsoLeft - 6, torsoTop - 2, 6, 14, colour);
  layer.rect(torsoLeft - 6, torsoTop + 5, 6, 1, '#000000'); // the fold
}

/** The camcorder, held up in front of the face. */
export function drawCamcorder(layer: Layer, centreX: number, headTop: number): void {
  layer.rect(centreX + 6, headTop + 4, 4, 3, '#333333');
  layer.px(centreX + 10, headTop + 5, '#555555'); // lens
}

/** A paper map held open at chest height, with a green park and a blue river on it. */
export function drawMap(layer: Layer, handX: number, handY: number): void {
  layer.rect(handX, handY, 5, 4, '#FFFFCC');
  layer.px(handX + 1, handY + 1, '#339900');
  layer.px(handX + 3, handY + 2, '#3366CC');
}

/** Glasses drawn over the finished face: a black ring round the eye and an arm to the ear. */
export function drawGlasses(frame: Layer, headLeft: number, headTop: number): void {
  const eyeX = headLeft + 6;
  const eyeY = headTop + 4;
  frame.px(eyeX - 1, eyeY, '#000000');
  frame.px(eyeX + 1, eyeY, '#000000');
  frame.px(eyeX, eyeY - 1, '#000000');
  frame.px(eyeX, eyeY + 1, '#000000');
  frame.px(eyeX, eyeY, '#CCFFFF');
  frame.px(eyeX + 2, eyeY, '#000000');
}
