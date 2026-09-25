// The camp strip: your campsite in side cutaway (320×56). Each piece is a full-size 320×56 layer
// already in its place, so the engine just stacks the ones the player owns.
import { Layer } from './layer';
import { saveGfx } from './output';
import { prop, domeTent, bearBox } from './scenery/props';
import { drawFlames, campfireFrames, FIRE_FRAMES } from './scenery/fire';
import { seededRandom, randomInt } from './random';
import { boulderCamp, yosarSite } from './strip-camps';
import { gearPileStates, sleepingBag, cheapoBag, woolBlanket, snackBag, headlamp, backpack } from './strip-gear';

export const STRIP_WIDTH = 320;
export const STRIP_HEIGHT = 56;
export const STRIP_GROUND = 46; // the green line; feet stand on the row above it

function blank(): Layer {
  return new Layer(STRIP_WIDTH, STRIP_HEIGHT);
}

/** Cream backdrop, the ground line and dirt, like the remake's home strip. */
function ground(): Layer {
  const layer = blank();
  layer.rect(0, 0, STRIP_WIDTH, STRIP_HEIGHT, '#FFFFCC');
  layer.rect(0, STRIP_GROUND, STRIP_WIDTH, 1, '#339900');
  layer.rect(0, STRIP_GROUND + 1, STRIP_WIDTH, STRIP_HEIGHT - STRIP_GROUND - 1, '#CC9966');
  const random = seededRandom(90);
  for (let i = 0; i < 160; i++) layer.px(randomInt(random, STRIP_WIDTH), STRIP_GROUND + 2 + randomInt(random, 8), '#996633');
  return layer;
}

function tent(): Layer {
  const layer = blank();
  domeTent(layer, 16, STRIP_GROUND, '#CC6633', '#993300');
  return layer;
}

/** The tent after a bear came through: the door flap torn open, a rip down the side. */
function tornTent(): Layer {
  const layer = tent();
  layer.poly([[26, STRIP_GROUND], [32, STRIP_GROUND - 11], [40, STRIP_GROUND]], '#000000'); // the gaping door
  layer.line(40, STRIP_GROUND - 18, 44, STRIP_GROUND - 6, '#000000'); // claw rip
  layer.line(42, STRIP_GROUND - 18, 46, STRIP_GROUND - 7, '#000000');
  layer.line(38, STRIP_GROUND - 16, 41, STRIP_GROUND - 8, '#000000');
  prop(layer, 44, STRIP_GROUND - 3, 8, 4, (part) => part.rect(1, 1, 6, 2, '#993300')); // a shred of the flap
  return layer;
}

function bearBoxPiece(): Layer {
  const layer = blank();
  bearBox(layer, 158, STRIP_GROUND, 30, true);
  return layer;
}

/** The stone ring, the charred log and a log bench, shown whether or not the fire burns. */
function firePit(): Layer {
  const layer = blank();
  for (let i = 0; i < 6; i++) {
    prop(layer, 106 + i * 4, STRIP_GROUND - 3 + (i % 2), 6, 4, (part) => part.rect(1, 1, 4, 2, '#888888'));
  }
  prop(layer, 109, STRIP_GROUND - 5, 19, 4, (part) => part.rect(1, 1, 17, 2, '#663300'));
  // A log bench left of the fire, where a partner sits facing it (x 80-100).
  prop(layer, 79, STRIP_GROUND - 5, 22, 6, (part) => { part.rect(1, 1, 20, 4, '#996633'); part.rect(1, 1, 2, 4, '#CC9966'); });
  layer.rect(84, STRIP_GROUND - 3, 12, 1, '#663300'); // bark line
  return layer;
}

function flames(): Layer[] {
  const frames: Layer[] = [];
  for (let frame = 0; frame < FIRE_FRAMES; frame++) {
    const layer = blank();
    drawFlames(layer, 114, STRIP_GROUND - 4, 8, frame);
    frames.push(layer);
  }
  return frames;
}

export function buildStrip(): void {
  saveGfx('strip_ground', [ground()]);
  saveGfx('strip_tent', [tent()]);
  saveGfx('strip_tent_torn', [tornTent()]);
  saveGfx('strip_bearbox', [bearBoxPiece()]);
  saveGfx('strip_firepit', [firePit()]);
  saveGfx('strip_sleeping_bag', [sleepingBag()]);
  saveGfx('strip_cheapo_bag', [cheapoBag()]);
  saveGfx('strip_wool_blanket', [woolBlanket()]);
  saveGfx('strip_snackbag', [snackBag()]);
  saveGfx('strip_headlamp', [headlamp()]);
  saveGfx('strip_backpack', [backpack(false)]);
  saveGfx('strip_pack_open', [backpack(true)]);
  saveGfx('strip_camp4_boulders', [boulderCamp()]);
  saveGfx('strip_yosar_site', [yosarSite()]);
  gearPileStates().forEach((layer, level) => saveGfx(`strip_gear_${level}`, [layer]));
  saveGfx('strip_fire', flames(), { anims: { burn: { fps: 7, frames: [0, 1, 2, 3] } } });
  // The same flames for fire rings in the world (Camp 4's communal fire is at x 189, ground 150).
  saveGfx('fx_campfire', campfireFrames(), { anims: { burn: { fps: 7, frames: [0, 1, 2, 3] } } });
}
