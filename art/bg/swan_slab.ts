// Swan Slab, one screen: the beginner slab right next to Camp 4 and the road, with bushes on the
// left (where the cans get thrown) and the roadside pullout on the right where tourists stop.
// Positions follow src/data/locations/swanSlab.ts. Ground line at y 158.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import type { Layer } from '../../tools/art/layer';
import { drawRock, drawRidge, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles, prop } from '../../tools/art/scenery/props';
import { seededRandom, randomInt } from '../../tools/art/random';

const GROUND = 158;

/** Low stippled bushes (manzanita and young oaks) along the ground. */
function bushes(layer: Layer, left: number, right: number, height: number, seed: number): void {
  const random = seededRandom(seed);
  const greens = ['#336600', '#339900', '#669933', '#003300'];
  for (let i = 0; i < (right - left) * height * 1.4; i++) {
    const x = left + randomInt(random, right - left);
    // Rounded tops: the bush is tallest in the middle of each clump.
    const clump = Math.sin(((x - left) / (right - left)) * Math.PI * 3) * 0.3 + 0.7;
    const top = GROUND - Math.round(height * clump);
    const y = top + randomInt(random, GROUND - top);
    if (random() < 0.88) layer.px(x, y, greens[randomInt(random, greens.length)]);
  }
}

/** A roadside post-and-rail fence along the pullout. */
function fence(layer: Layer, left: number, right: number): void {
  prop(layer, left - 1, GROUND - 13, right - left + 2, 14, (part) => {
    for (let x = 1; x < right - left; x += 14) part.rect(x, 1, 3, 12, '#663300');
    part.rect(1, 3, right - left, 2, '#996633');
    part.rect(1, 8, right - left, 2, '#996633');
  });
}

function screen(scene: Scene): void {
  drawRidge(scene.far, [[-2, 78], [30, 48], [70, 60], [110, 38], [150, 52], [170, 68], [170, 160], [-2, 160]], '#CCCCFF', '#9999CC', 7);
  // The big wall behind Swan Slab, cropped by the top and the right edge; extended to -10 so the
  // new rows add more wall instead of flat sky.
  drawRock(scene.far, [[150, 160], [170, 68], [206, 28], [240, -10], [322, -10], [322, 160]], {
    seed: 61,
    cracks: 20,
    // All in shade, so the lit slab in front stands out; the far corner is darker still.
    shade: [{ shape: [[140, -10], [322, -10], [322, 160], [140, 160]] }, { shape: [[286, -10], [322, -10], [322, 160], [300, 160]], solid: true }],
    roofs: [{ x: 250, y: 48, width: 14 }, { x: 290, y: 92, width: 10 }],
    ledges: [{ x: 214, y: 42, width: 12 }, { x: 268, y: 68, width: 14 }],
    streaks: [{ x: 230, y: 18, length: 90, width: 4 }, { x: 296, y: -8, length: 110, width: 5 }],
    longCracks: [{ x: 258, y: -8, length: 120 }],
  });
  // Swan Slab itself: a rounded, lower-angle apron, mostly lit, with crack lines for the routes.
  drawRock(scene.far, [[60, 160], [66, 118], [78, 78], [96, 46], [116, 28], [150, 22], [186, 26], [208, 44], [220, 88], [228, 160]], {
    seed: 63,
    cracks: 6,
    lit: [[[60, 160], [66, 118], [78, 78], [96, 46], [116, 28], [140, 24], [150, 160]]],
    shade: [{ shape: [[196, 32], [210, 44], [222, 88], [230, 160], [200, 160], [196, 88]] }],
    lines: [[[150, 22], [146, 58], [140, 104], [136, 160]]], // the arete between the two faces
    ledges: [{ x: 112, y: 64, width: 16 }, { x: 160, y: 96, width: 14 }, { x: 84, y: 120, width: 10 }],
    roofs: [{ x: 170, y: 54, width: 10 }],
    streaks: [{ x: 124, y: 30, length: 90, width: 3 }, { x: 180, y: 32, length: 70, width: 3 }],
    // Oak Tree Flake and the other easy cracks: long, continuous lines up the slab.
    longCracks: [{ x: 102, y: 46, length: 110 }, { x: 128, y: 28, length: 128 }, { x: 170, y: 28, length: 125 }, { x: 196, y: 52, length: 100 }],
  });
  // The chalked beginner route the climbing animation follows: the crack at x 128, up to y 24.
  drawRouteLine(scene.far, [[128, 158], [127, 118], [129, 78], [128, 32]], 71);
  drawTalus(scene.far, 150, 320, GROUND - 1, 64);

  // Pines on the slab's crest, and a black oak over the bushes at its foot.
  const random = seededRandom(65);
  drawOak(scene.near, 30, GROUND, random);
  drawPine(scene.near, 150, 28, 26, 10, random);
  drawPine(scene.near, 186, 30, 20, 8, random);
  for (const [x, height] of [[240, 90], [304, 76]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CC9966', '#996633', 66);
  // The roadside pullout: packed grey gravel on the right half of the ground band.
  scene.near.rect(236, GROUND + 2, 84, 16, '#BBBBBB');
  const gravel = seededRandom(67);
  for (let i = 0; i < 300; i++) scene.near.px(236 + randomInt(gravel, 84), GROUND + 2 + randomInt(gravel, 16), gravel() < 0.5 ? '#999999' : '#DDDDDD');
  drawPebbles(scene.near, GROUND, 10, 68);
  drawTufts(scene.near, GROUND, 30, 69);
  bushes(scene.near, 4, 62, 20, 70);
  fence(scene.near, 288, 320);
}

export const background: BackgroundScript = {
  location: 'swan_slab',
  sky: '#CCFFFF',
  screens: [screen],
};
