// El Cap Meadow, two screens. West: El Capitan as seen from the meadow, the game's big landmark:
// the lit southwest face on the left meets the shaded southeast face at the Nose prow, with the
// Great Roof and the dark diorite "map" of the North America Wall on the right, cropped by the top.
// East: the southeast face stepping down to the East Buttress, and El Cap Bridge over the Merced.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { Layer, type Point } from '../../tools/art/layer';
import { drawRock, drawRidge, drawTalus } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import { drawGround, prop } from '../../tools/art/scenery/props';
import { stoneWall } from '../../tools/art/scenery/buildings';
import { drawText } from '../../tools/art/fonts';
import { seededRandom, randomInt } from '../../tools/art/random';

const GROUND = 158;
const MEADOW = '#99CC66';
const MEADOW_SPECK = '#669933';
// The Nose prow runs from the top edge down to the toe: the line between light and shade.
// Extended 8px further up (to -10) so the extra rows show more of El Cap, not flat sky.
const PROW: Point[] = [[150, -10], [154, 38], [160, 78], [164, 118], [168, 160]];

/** Tall meadow grass: blades of green poking up over the ground line. */
function meadowGrass(layer: Layer, left: number, right: number, seed: number): void {
  const random = seededRandom(seed);
  for (let i = 0; i < (right - left) * 0.6; i++) {
    const x = left + randomInt(random, right - left);
    const height = 1 + randomInt(random, 4);
    for (let j = 1; j <= height; j++) layer.px(x, GROUND - j + 1, j === height ? '#669933' : '#339900');
  }
}

/** A split-rail fence with a small hand-lettered sign: the meadow is closed for restoration. */
function fence(layer: Layer, left: number, right: number): void {
  prop(layer, left - 1, GROUND - 12, right - left + 2, 13, (part) => {
    for (let x = 1; x < right - left; x += 18) part.rect(x, 1, 3, 11, '#996633');
    part.rect(1, 3, right - left, 2, '#CC9966');
    part.rect(1, 7, right - left, 2, '#CC9966');
  });
  const signX = left + 4; // left of the binocular tourists (x 120-184)
  prop(layer, signX, GROUND - 30, 55, 31, (part) => {
    part.rect(1, 1, 53, 19, '#FFFFFF');
    part.rect(26, 20, 3, 10, '#996633');
  });
  drawText(layer, 'STAY OFF', signX + 4, GROUND - 28, '#000000');
  drawText(layer, 'MEADOW', signX + 10, GROUND - 19, '#000000');
}

/**
 * The Great Roof: a long black roof slanting up to the right across the southeast face near the
 * prow, with a band of dithered shadow under it.
 */
function greatRoof(far: Layer): void {
  const from: Point = [172, 66];
  const to: Point = [214, 48];
  const steps = to[0] - from[0];
  for (let i = 0; i <= steps; i++) {
    const x = from[0] + i;
    const y = Math.round(from[1] + ((to[1] - from[1]) * i) / steps);
    if (!far.isSet(x, y)) continue;
    far.px(x, y, '#000000');
    far.px(x, y + 1, '#000000');
    for (let j = 2; j < 8; j++) if ((x + j) % 2 === 0 || j < 4) far.px(x, y + j, j < 4 ? '#666666' : '#888888');
  }
}

/**
 * The North America Wall: the dark diorite patch on the southeast face, shaped (as climbers say)
 * like a map of North America: broad Canada at the top, narrowing to Mexico, with Florida on the
 * right and Central America trailing down to the left.
 */
function northAmericaWall(far: Layer, seed: number): void {
  const continent: Point[] = [
    [206, 78], [226, 68], [252, 66], [276, 70], [296, 78], [302, 92], [292, 104], [290, 116], [296, 126], // the east coast and Florida
    [286, 124], [272, 120], [262, 128], [250, 136], [240, 146], [232, 148], [236, 136], [228, 126], [214, 112], [208, 96],
  ];
  const mask = new Layer(far.width, far.height);
  mask.poly(continent, '#000000');
  const random = seededRandom(seed);
  mask.forEachFilled((x, y) => {
    if (!far.isSet(x, y)) return;
    const roll = random();
    if (roll < 0.62) far.px(x, y, '#555555');
    else if (roll < 0.85) far.px(x, y, '#666666');
  });
  // A black edge on its upper coast, so the shape reads from across the meadow.
  for (let i = 0; i + 1 < 9; i++) far.line(continent[i][0], continent[i][1] - 1, continent[i + 1][0], continent[i + 1][1] - 1, '#333333');
}

function west(scene: Scene): void {
  // El Cap fills the screen; only the top-right corner shows sky, where the summit rolls away east.
  // Its top edge (the old -2 points) is extended to -10, so the new rows add 8px more of El Cap's
  // summit rather than a flat strip of sky above the landmark.
  drawRock(scene.far, [[-2, 160], [-2, -10], [322, -10], [322, 32], [300, 20], [270, 12], [240, -10], [322, -10], [322, 160]], {
    seed: 111,
    cracks: 30,
    // The southwest face in full sun; the southeast face in deep shade, darkest right by the prow.
    lit: [[[-2, -10], [150, -10], [154, 38], [160, 78], [164, 118], [168, 160], [-2, 160]]],
    shade: [
      { shape: [[150, -10], [322, -10], [322, 160], [168, 160], [164, 118], [160, 78], [154, 38]], solid: true },
      { shape: [[150, -10], [186, -10], [196, 160], [168, 160], [164, 118], [160, 78], [154, 38]], solid: true, colour: '#999999' },
    ],
    lines: [PROW],
    roofs: [{ x: 60, y: 54, width: 14 }, { x: 110, y: 98, width: 10 }, { x: 250, y: 38, width: 12 }],
    ledges: [{ x: 120, y: 68, width: 14 }, { x: 30, y: 112, width: 14 }, { x: 180, y: 118, width: 10 }],
    streaks: [{ x: 90, y: -10, length: 130, width: 5 }, { x: 40, y: 18, length: 110, width: 3 }, { x: 130, y: -8, length: 120, width: 3 }],
    longCracks: [{ x: 70, y: -8, length: 150 }, { x: 118, y: -8, length: 150 }, { x: 26, y: 28, length: 120 }],
  });
  // Draw the prow again, 2 px wide, so the silhouette edge is the strongest line on screen.
  for (let i = 0; i + 1 < PROW.length; i++) {
    scene.far.line(PROW[i][0], PROW[i][1], PROW[i + 1][0], PROW[i + 1][1], '#000000');
    scene.far.line(PROW[i][0] + 1, PROW[i][1], PROW[i + 1][0] + 1, PROW[i + 1][1], '#000000');
  }
  greatRoof(scene.far);
  northAmericaWall(scene.far, 112);
  drawTalus(scene.far, 0, 320, GROUND - 1, 113);

  const random = seededRandom(114);
  for (const [x, height] of [[6, 70], [24, 58], [306, 64]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, MEADOW, MEADOW_SPECK, 115);
  meadowGrass(scene.near, 0, 320, 116);
  fence(scene.near, 60, 250);
}

/** El Cap Bridge: a stone-faced deck over the Merced, which runs through the ground band below. */
function bridge(scene: Scene, left: number, right: number): void {
  const layer = scene.near;
  layer.rect(left, GROUND + 2, right - left, 176 - GROUND - 2, '#3399FF');
  const random = seededRandom(117);
  for (let i = 0; i < 70; i++) layer.rect(left + randomInt(random, right - left - 3), GROUND + 3 + randomInt(random, 14), 3, 1, random() < 0.5 ? '#66CCFF' : '#FFFFFF');
  prop(layer, left - 1, GROUND - 1, 14, 20, (part) => stoneWall(part, 1, 1, 12, 18, 118));
  prop(layer, right - 13, GROUND - 1, 14, 20, (part) => stoneWall(part, 1, 1, 12, 18, 119));
  prop(layer, left - 1, GROUND - 2, right - left + 2, 5, (part) => part.rect(1, 1, right - left, 3, '#999999'));
  prop(layer, left - 1, GROUND - 14, right - left + 2, 13, (part) => {
    for (let x = 1; x < right - left; x += 12) part.rect(x, 1, 3, 12, '#663300');
    part.rect(1, 2, right - left, 2, '#996633');
  });
}

function east(scene: Scene): void {
  drawRidge(scene.far, [[150, 160], [200, 78], [250, 64], [322, 72], [322, 160]], '#CCCCFF', '#9999CC', 17);
  // The rest of the southeast face, stepping down to the East Buttress.
  drawRock(scene.far, [[-2, 160], [-2, 32], [30, 38], [80, 52], [120, 72], [150, 100], [176, 132], [190, 160]], {
    seed: 121,
    cracks: 16,
    shade: [{ shape: [[-2, 32], [30, 38], [80, 52], [120, 72], [150, 100], [176, 132], [190, 160], [-2, 160]], solid: true }],
    lines: [[[150, 100], [120, 118], [96, 160]]], // the East Buttress edge
    roofs: [{ x: 40, y: 78, width: 12 }],
    ledges: [{ x: 60, y: 108, width: 12 }, { x: 110, y: 88, width: 10 }],
    streaks: [{ x: 30, y: 38, length: 110, width: 4 }, { x: 90, y: 58, length: 90, width: 3 }],
  });
  drawTalus(scene.far, 0, 200, GROUND - 1, 122);
  const random = seededRandom(123);
  for (const [x, height] of [[200, 84], [230, 70], [308, 96]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawOak(scene.near, 128, GROUND, random); // clear of the Manure Pile trail marker at x 480 (local 160)
  drawGround(scene.near, GROUND, MEADOW, MEADOW_SPECK, 124);
  meadowGrass(scene.near, 0, 240, 125);
  bridge(scene, 250, 322);
}

export const background: BackgroundScript = {
  location: 'el_cap_meadow',
  sky: '#CCFFFF',
  screens: [west, east],
};
