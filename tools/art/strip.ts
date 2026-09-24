// The camp strip: your campsite in side cutaway (320×56). Each piece is a full-size 320×56 layer
// already in its place, so the engine just stacks the ones the player owns.
import { Layer } from './layer';
import { saveGfx } from './output';
import { prop, domeTent, bearBox } from './scenery/props';
import { drawFlames, campfireFrames, FIRE_FRAMES } from './scenery/fire';
import { seededRandom, randomInt } from './random';
import { gearPileStates, sleepingBag, cheapoBag, snackBag } from './strip-gear';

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

function bearBoxPiece(): Layer {
  const layer = blank();
  bearBox(layer, 158, STRIP_GROUND, 30, true);
  return layer;
}

/** The stone ring and log, shown whether or not the fire burns. */
function firePit(): Layer {
  const layer = blank();
  for (let i = 0; i < 6; i++) {
    prop(layer, 106 + i * 4, STRIP_GROUND - 3 + (i % 2), 6, 4, (part) => part.rect(1, 1, 4, 2, '#888888'));
  }
  prop(layer, 109, STRIP_GROUND - 5, 19, 4, (part) => part.rect(1, 1, 17, 2, '#663300'));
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
  saveGfx('strip_bearbox', [bearBoxPiece()]);
  saveGfx('strip_firepit', [firePit()]);
  saveGfx('strip_sleeping_bag', [sleepingBag()]);
  saveGfx('strip_cheapo_bag', [cheapoBag()]);
  saveGfx('strip_snackbag', [snackBag()]);
  gearPileStates().forEach((layer, level) => saveGfx(`strip_gear_${level}`, [layer]));
  saveGfx('strip_fire', flames(), { anims: { burn: { fps: 7, frames: [0, 1, 2, 3] } } });
  // The same flames for fire rings in the world (Camp 4's communal fire is at x 189, ground 150).
  saveGfx('fx_campfire', campfireFrames(), { anims: { burn: { fps: 7, frames: [0, 1, 2, 3] } } });
}
