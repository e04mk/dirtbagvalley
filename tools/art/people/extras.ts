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
  seed?: number;
};

/** Paints a pattern over the shirt's filled pixels, then the yoke, zip and fanny pack on top. */
export function decorateShirt(layer: Layer, extras: Extras, left: number, top: number, width: number, height: number): void {
  const random = seededRandom(extras.seed ?? 3);
  layer.forEachFilled((x, y) => {
    if (extras.plaid && (x % 3 === 0 || y % 3 === 0)) layer.px(x, y, extras.plaid);
    if (extras.stripes && (y - top) % 2 === 1) layer.px(x, y, extras.stripes);
    if (extras.flowers && random() < 0.22) layer.px(x, y, extras.flowers[randomInt(random, extras.flowers.length)]);
  });
  if (extras.yoke) layer.rect(left, top + 2, width, 2, extras.yoke);
  if (extras.zip) layer.rect(left + width - 2, top + 1, 1, height - 1, extras.zip);
  if (extras.fannyPack) layer.rect(left, top + height - 2, width + 2, 2, extras.fannyPack);
}

/** A backpack behind the shoulders: a tall block with a darker flap on top. */
export function drawBackpack(layer: Layer, extras: Extras, torsoLeft: number, torsoTop: number, torsoHeight: number): void {
  if (!extras.backpack) return;
  layer.rect(torsoLeft - 3, torsoTop + 1, 3, torsoHeight - 1, extras.backpack.colour);
  layer.rect(torsoLeft - 3, torsoTop + 1, 3, 1, extras.backpack.flap);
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
