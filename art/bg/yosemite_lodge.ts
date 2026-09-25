// Yosemite Lodge, two screens. West: the Mountain Room Bar (a low 1950s lodge building) under
// Yosemite Falls, upper and lower, with its patio. East: the cafeteria and, round the back, the
// dumpsters. Positions are sent to content, who places the hotspots on them.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import type { Layer } from '../../tools/art/layer';
import { drawRock, drawTalus } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles, prop } from '../../tools/art/scenery/props';
import { boardWall, stoneWall, windowPane, door, signBoard } from '../../tools/art/scenery/buildings';
import { cycleIndices } from '../../tools/art/palette';
import { seededRandom } from '../../tools/art/random';

const GROUND = 150;

/** A low 1950s lodge building: flat roof with a deep brown fascia, cedar siding, a stone chimney. */
function lodgeBuilding(scene: Scene, left: number, width: number, height: number, seed: number): number {
  const top = GROUND - height;
  prop(scene.near, left - 6, top - 7, width + 12, height + 8, (part) => {
    part.rect(1, 1, width + 10, 5, '#663300'); // the flat roof's fascia, overhanging
    boardWall(part, 7, 6, width - 2, height - 6, '#996633', '#663300', 3);
    stoneWall(part, 7, height - 6, width - 2, 7, seed); // stone footing
  });
  prop(scene.near, left + width - 24, top - 18, 12, 12, (part) => stoneWall(part, 1, 1, 10, 11, seed + 1)); // chimney
  return top;
}

/** A band of windows along a wall. */
function windowBand(layer: Layer, left: number, top: number, count: number, width: number, gap: number): void {
  for (let i = 0; i < count; i++) windowPane(layer, left + i * (width + gap), top, width, 14, 2, 2);
}

/** Upper and lower Yosemite Falls in one: the long ribbon, the cascades in the middle, the lower fall. */
function falls(layer: Layer, centreX: number): void {
  const water = cycleIndices('water');
  const ribbon = (x: number, top: number, bottom: number, width: number) => {
    for (let y = top; y < bottom; y++) {
      for (let i = 0; i < width; i++) {
        const band = (y + i * 2) % 5;
        layer.px(x + i + Math.round(Math.sin(y * 0.07)), y, band < water.length ? water[band] : '#FFFFFF');
      }
    }
  };
  ribbon(centreX, 0, 62, 4); // the upper fall
  ribbon(centreX + 6, 64, 80, 3); // the middle cascades, stepping right
  ribbon(centreX + 2, 82, 118, 5); // the lower fall
}

function west(scene: Scene): void {
  drawRock(scene.far, [[-2, 152], [-2, 10], [60, 2], [150, -2], [322, -2], [322, 152]], {
    seed: 151,
    cracks: 26,
    shade: [
      { shape: [[176, -2], [226, -2], [232, 60], [230, 120], [184, 124], [172, 60]] }, // the falls' alcove
      { shape: [[188, -2], [214, -2], [218, 50], [214, 112], [196, 112], [190, 50]], solid: true, colour: '#999999' },
    ],
    lit: [[[-2, 10], [60, 2], [110, -2], [80, 152], [-2, 152]]],
    roofs: [{ x: 60, y: 40, width: 14 }, { x: 260, y: 60, width: 12 }],
    ledges: [{ x: 110, y: 70, width: 12 }, { x: 250, y: 30, width: 16 }, { x: 30, y: 90, width: 10 }],
    streaks: [{ x: 40, y: 10, length: 100, width: 4 }, { x: 130, y: 0, length: 110, width: 5 }, { x: 280, y: 0, length: 120, width: 4 }],
    longCracks: [{ x: 150, y: 0, length: 120 }, { x: 250, y: 10, length: 110 }],
  });
  falls(scene.far, 200);
  drawTalus(scene.far, 0, 320, GROUND - 1, 152);

  const random = seededRandom(153);
  for (const [x, height] of [[8, 96], [178, 70], [300, 100]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CCCC99', '#999966', 154);
  drawPebbles(scene.near, GROUND, 8, 155);
  drawTufts(scene.near, GROUND, 20, 156);

  // The Mountain Room Bar: x 30-170.
  const top = lodgeBuilding(scene, 30, 140, 40, 157);
  signBoard(scene.near, 100, top - 6, 'MOUNTAIN ROOM BAR', '#000000', '#FFCC00');
  windowBand(scene.near, 38, top + 8, 3, 16, 3);
  windowBand(scene.near, 118, top + 8, 2, 16, 3);
  door(scene.near, 96, top + 8, 14, 28, '#663300', true);
  // A neon beer sign in the window (it glows at night: its colours are emissive).
  scene.near.rect(42, top + 12, 8, 4, '#FF3300');
  scene.near.rect(44, top + 13, 4, 2, '#FFCC00');
  // The patio: two picnic tables at x 196-280.
  for (const x of [196, 244]) {
    prop(scene.near, x, GROUND - 13, 38, 14, (part) => {
      part.rect(1, 1, 36, 3, '#996633');
      part.rect(4, 4, 2, 9, '#663300');
      part.rect(32, 4, 2, 9, '#663300');
      part.rect(0, 7, 38, 2, '#996633');
    });
  }
}

/** Two big green dumpsters, lids down, behind the cafeteria. */
function dumpsters(scene: Scene, left: number): void {
  for (const x of [left, left + 40]) {
    prop(scene.near, x, GROUND - 26, 38, 27, (part) => {
      part.rect(1, 5, 36, 21, '#336633');
      part.poly([[0, 6], [3, 1], [35, 1], [37, 6]], '#003300');
    });
    scene.near.rect(x + 4, GROUND - 14, 30, 1, '#003300');
  }
  // A torn trash bag and a milk carton that missed.
  prop(scene.near, left + 80, GROUND - 8, 11, 9, (part) => part.ellipse(5, 5, 4, 3, '#333333'));
  scene.near.rect(left + 93, GROUND - 5, 3, 5, '#FFFFFF');
  scene.near.rect(left + 93, GROUND - 5, 3, 1, '#3366CC');
}

function east(scene: Scene): void {
  drawRock(scene.far, [[-2, 152], [-2, -2], [200, -2], [240, 30], [280, 50], [322, 56], [322, 152]], {
    seed: 161,
    cracks: 24,
    shade: [{ shape: [[-2, -2], [40, -2], [30, 152], [-2, 152]] }],
    roofs: [{ x: 100, y: 50, width: 14 }, { x: 250, y: 80, width: 10 }],
    ledges: [{ x: 60, y: 30, width: 14 }, { x: 200, y: 60, width: 12 }],
    streaks: [{ x: 80, y: 0, length: 110, width: 4 }, { x: 160, y: 0, length: 100, width: 3 }],
    longCracks: [{ x: 120, y: 0, length: 130 }],
  });
  drawTalus(scene.far, 0, 320, GROUND - 1, 162);
  const random = seededRandom(163);
  for (const [x, height] of [[6, 90], [206, 76], [310, 96]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawOak(scene.near, 290, GROUND, random);
  drawGround(scene.near, GROUND, '#CCCC99', '#999966', 164);
  drawPebbles(scene.near, GROUND, 8, 165);
  drawTufts(scene.near, GROUND, 20, 166);

  // The cafeteria: x 16-196, a long glass front.
  const top = lodgeBuilding(scene, 16, 180, 44, 167);
  signBoard(scene.near, 106, top - 6, 'CAFETERIA', '#FFFFFF', '#CC0000');
  windowBand(scene.near, 24, top + 8, 4, 16, 3);
  windowBand(scene.near, 124, top + 8, 3, 16, 3);
  door(scene.near, 101, top + 8, 11, 32, '#663300', true);
  door(scene.near, 112, top + 8, 11, 32, '#663300', true);
  // Round the back: the kitchen door (the dishwashing job) and the dumpsters, x 214-310.
  dumpsters(scene, 214);
}

export const background: BackgroundScript = {
  location: 'yosemite_lodge',
  sky: '#CCFFFF',
  screens: [west, east],
};
