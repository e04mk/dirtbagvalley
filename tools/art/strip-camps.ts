// Camp strip pieces for the other places you can sleep (contracts section 16), each a full 320×48
// layer in place of the Camp 4 tent spot: the boulders you hide between after the 7-night limit, and
// the YOSAR site's big canvas wall tent with its rescue gear.
import { Layer } from './layer';
import { prop } from './scenery/props';
import { drawText } from './fonts';
import { seededRandom, randomInt } from './random';

const WIDTH = 320;
const HEIGHT = 48;
const GROUND = 40;

/** A granite boulder with speckle, a shaded side, a crack and a few chalk marks. */
function boulder(layer: Layer, shape: [number, number][], seed: number): void {
  const random = seededRandom(seed);
  prop(layer, 0, 0, WIDTH, HEIGHT, (part) => {
    part.poly(shape, '#DDDDDD');
    part.forEachFilled((x, y) => {
      if (random() < 0.2) part.px(x, y, random() < 0.7 ? '#BBBBBB' : '#EEEEEE');
    });
  });
  const [x0, y0] = shape[1];
  layer.line(x0 + 4, y0 + 3, x0 + 7, GROUND - 3, '#000000');
  for (let i = 0; i < 3; i++) layer.px(x0 + 3 + randomInt(random, 10), y0 + 4 + randomInt(random, 12), '#FFFFFF');
}

/**
 * Hiding in the Camp 4 boulders: two big boulders at the left end, the right one leaning over the
 * gap where your bedding lies (x 20-54), so you sleep under an overhang, out of the rangers' sight.
 */
export function boulderCamp(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  boulder(layer, [[0, GROUND], [0, 14], [8, 8], [18, 12], [22, GROUND]], 221);
  boulder(layer, [[52, GROUND], [48, 20], [30, 12], [42, 4], [70, 2], [96, 14], [100, GROUND]], 222);
  // The overhang's shadow on the ground under it.
  for (let x = 24; x < 52; x += 2) layer.px(x, GROUND - 1, '#999999');
  return layer;
}

/**
 * The YOSAR site: a yellow canvas wall tent, a stretcher leaning on it, a radio mast. Its
 * positions were hand-placed against the old 56-tall strip, not GROUND-relative, so they all
 * move up 6px to meet the strip's new, higher ground line.
 */
export function yosarSite(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  prop(layer, 8, 6, 76, 35, (part) => {
    part.poly([[0, 12], [14, 0], [60, 0], [74, 12]], '#CC9933'); // roof (yellow, like the YOSAR tent in Camp 4)
    part.rect(3, 12, 68, 22, '#FFCC33'); // walls
  });
  layer.rect(58, 24, 12, 16, '#996633'); // the door, flap tied open
  layer.rect(60, 26, 8, 14, '#000000');
  drawText(layer, 'YOSAR', 14, 24, '#CC0000');
  // A Stokes litter (the rescue stretcher), leaning on the tent.
  prop(layer, 84, 8, 14, 33, (part) => part.poly([[1, 32], [3, 1], [12, 1], [12, 32]], '#FF3300'));
  for (let y = 12; y < 38; y += 4) layer.rect(87, y, 9, 1, '#000000');
  // A radio mast with its aerial, for the call-outs.
  layer.rect(104, 0, 1, 40, '#333333');
  layer.rect(101, 0, 7, 1, '#333333');
  layer.px(104, 0, '#CC0000'); // the aerial cap, right at the top of the strip now
  return layer;
}
