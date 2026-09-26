// Yosemite Village, two screens. West: the Village Store (stone base, board walls, shingle roof,
// porch) and its recycling bins, under the Royal Arches. East: Degnan's Deli and the dumpster in its
// fenced yard behind, with Half Dome up the valley. Positions follow src/data/locations/yosemiteVillage.ts.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawRidge } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles, prop } from '../../tools/art/scenery/props';
import { shingleRoof, boardWall, stoneWall, windowPane, door, signBoard, porch } from '../../tools/art/scenery/buildings';
import { drawText } from '../../tools/art/fonts';
import { seededRandom } from '../../tools/art/random';

const GROUND = 150;
const PATH = '#CCCC99';
const PATH_SPECK = '#999966';

/** A narrow ranger-station front, squeezed in left of the store (hotspot x 4-34, y 96-150). */
function visitorCenter(scene: Scene): void {
  prop(scene.near, 2, 92, 30, 56, (part) => {
    shingleRoof(part, 2, 0, 22, 8, 4, '#336633', '#003300');
    boardWall(part, 2, 8, 22, 24, '#999999', '#666666');
    stoneWall(part, 2, 32, 22, 20, 91);
  });
  signBoard(scene.near, 17, 94, 'NPS', '#FFFFCC', '#003300');
  windowPane(scene.near, 6, 108, 10, 12, 2, 2);
  door(scene.near, 20, 108, 10, 26, '#336633', true);
  // The weather board: a small pinned card, for the forecast the ranger posts each evening.
  prop(scene.near, 20, 130, 10, 14, (part) => part.rect(1, 0, 8, 13, '#996633'));
  scene.near.rect(22, 133, 6, 5, '#FFFFFF');
  scene.near.rect(23, 134, 4, 1, '#3366CC');
  scene.near.rect(23, 136, 3, 1, '#3366CC');
}

function villageStore(scene: Scene): void {
  // Hotspot x 40-160, y 90-150. The building is a little wider than the door hotspot.
  const left = 34; // shifted right from the screen edge to leave room for the Visitor Center
  prop(scene.near, left, 84, 145, 67, (part) => {
    shingleRoof(part, 8, 0, 128, 16, 7, '#663300', '#330000');
    boardWall(part, 8, 17, 128, 34, '#996633', '#663300');
    stoneWall(part, 8, 51, 128, 15, 81);
  });
  signBoard(scene.near, left + 72, 86, 'VILLAGE STORE', '#FFFFCC', '#000000');
  // Big shop windows either side of the glass double doors.
  windowPane(scene.near, left + 14, 106, 20, 16, 2, 2);
  windowPane(scene.near, left + 38, 106, 20, 16, 2, 2);
  windowPane(scene.near, left + 88, 106, 20, 16, 2, 2);
  windowPane(scene.near, left + 112, 106, 20, 16, 2, 2);
  door(scene.near, left + 62, 106, 11, 29, '#663300', true);
  door(scene.near, left + 73, 106, 11, 29, '#663300', true);
  // Posters in the windows: a SALE card and a bear warning.
  scene.near.rect(left + 16, 116, 6, 4, '#FFFFFF');
  scene.near.rect(left + 17, 117, 4, 1, '#CC0000');
  scene.near.rect(left + 114, 115, 5, 5, '#FFCC00');
  scene.near.px(left + 116, 117, '#000000');
  porch(scene.near, left + 4, 101, 137, 36, 6, '#663300');
  // Steps up to the door.
  scene.near.rect(left + 58, 135, 30, 1, '#000000');
  scene.near.rect(left + 58, 136, 30, 3, '#BBBBBB');
}

function recyclingBins(scene: Scene): void {
  // Hotspot x 188-232, y 122-150: three bins and a sign on a post.
  const bins: [number, string][] = [[189, '#3366CC'], [204, '#339933'], [219, '#888888']];
  for (const [x, colour] of bins) {
    prop(scene.near, x - 1, 129, 16, 22, (part) => {
      part.rect(1, 3, 13, 18, colour);
      part.rect(0, 1, 15, 3, colour); // lid
    });
    scene.near.rect(x, 133, 13, 1, '#000000'); // lid line
    scene.near.rect(x + 4, 131, 5, 1, '#000000'); // slot
  }
  // A white can drawn on the blue bin, and a recycling arrow on the green one.
  scene.near.rect(194, 137, 3, 5, '#FFFFFF');
  scene.near.px(208, 138, '#FFFFFF');
  scene.near.rect(207, 139, 3, 1, '#FFFFFF');
  scene.near.rect(208, 140, 3, 1, '#FFFFFF');
  signBoard(scene.near, 210, 118, 'RECYCLE', '#FFFFFF', '#006600');
}

function west(scene: Scene): void {
  drawRidge(scene.far, [[200, 152], [240, 60], [280, 50], [322, 58], [322, 152]], '#CCCCFF', '#9999CC', 9);
  // The Royal Arches: granite cropped by the top, with the great curving arch bands.
  drawRock(scene.far, [[-2, 152], [-2, 18], [60, 10], [140, 16], [210, 30], [262, 56], [292, 90], [300, 152]], {
    seed: 71,
    cracks: 14,
    lit: [[[-2, 18], [60, 10], [100, 12], [60, 152], [-2, 152]]],
    arches: [
      { centreX: 140, centreY: 150, radiusX: 140, radiusY: 128, from: 0.35, to: 2.8, shadow: true },
      { centreX: 140, centreY: 150, radiusX: 120, radiusY: 108, from: 0.4, to: 2.75, shadow: true },
      { centreX: 140, centreY: 150, radiusX: 100, radiusY: 88, from: 0.45, to: 2.7, shadow: true },
      { centreX: 140, centreY: 150, radiusX: 80, radiusY: 68, from: 0.5, to: 2.6, colour: '#888888' },
    ],
    streaks: [{ x: 40, y: 20, length: 90, width: 4 }, { x: 200, y: 36, length: 70, width: 3 }, { x: 110, y: 14, length: 50, width: 3 }],
    ledges: [{ x: 20, y: 56, width: 10 }, { x: 230, y: 70, width: 12 }],
  });
  const random = seededRandom(72);
  // The first pine moved off x 8: the Visitor Center stands there now.
  for (const [x, height] of [[182, 70], [258, 92], [306, 80]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawOak(scene.near, 282, GROUND, random);
  drawGround(scene.near, GROUND, PATH, PATH_SPECK, 73);
  drawPebbles(scene.near, GROUND, 8, 74);
  drawTufts(scene.near, GROUND, 20, 75);
  visitorCenter(scene);
  villageStore(scene);
  recyclingBins(scene);
}

function degnans(scene: Scene): void {
  // Hotspot x 30-140 (local), y 96-150: a stone-and-timber deli with a striped awning.
  const left = 22;
  prop(scene.near, left, 88, 127, 63, (part) => {
    shingleRoof(part, 6, 0, 114, 14, 6, '#336633', '#003300');
    boardWall(part, 6, 15, 114, 27, '#CC9966', '#996633', 5);
    stoneWall(part, 6, 42, 114, 20, 82);
  });
  signBoard(scene.near, left + 63, 90, "DEGNAN'S DELI", '#FFFFFF', '#CC0000');
  windowPane(scene.near, left + 12, 108, 30, 18, 3, 2);
  windowPane(scene.near, left + 84, 108, 30, 18, 3, 2);
  door(scene.near, left + 54, 108, 14, 42, '#336633', true);
  // Red and white awnings over the windows.
  for (const x of [left + 10, left + 82]) {
    prop(scene.near, x - 1, 102, 36, 7, (part) => {
      for (let i = 0; i < 34; i++) part.rect(1 + i, 1, 1, 5, Math.floor(i / 3) % 2 === 0 ? '#CC0000' : '#FFFFFF');
    });
  }
  // An OPEN card in the window.
  scene.near.rect(left + 14, 116, 25, 9, '#000000');
  scene.near.rect(left + 15, 117, 23, 7, '#FFFFFF');
  drawText(scene.near, 'OPEN', left + 15, 117, '#CC0000');
  // A picnic table out front.
  prop(scene.near, 150, 138, 30, 13, (part) => {
    part.rect(1, 1, 28, 3, '#996633');
    part.rect(4, 4, 2, 8, '#663300');
    part.rect(24, 4, 2, 8, '#663300');
    part.rect(0, 7, 30, 2, '#996633');
  });
}

function dumpsterYard(scene: Scene): void {
  // A board fence closes off the back of Degnan's; the dumpster stands in front of it
  // (hotspot x 196-244, y 118-150).
  prop(scene.near, 186, 122, 90, 29, (part) => boardWall(part, 1, 1, 88, 27, '#996633', '#663300', 3));
  prop(scene.near, 194, 120, 52, 31, (part) => {
    part.rect(1, 6, 50, 24, '#336633');
    part.poly([[0, 7], [3, 1], [49, 1], [51, 7]], '#003300'); // the heavy lid, propped a little
  });
  scene.near.rect(198, 134, 44, 1, '#003300');
  scene.near.rect(198, 144, 44, 1, '#003300');
  drawText(scene.near, 'NO FOOD', 199, 136, '#FFFFFF');
  // Trash that missed: a pizza box and a cup on the ground.
  scene.near.rect(248, 146, 8, 3, '#FFFFFF');
  scene.near.rect(248, 146, 8, 1, '#CC0000');
  scene.near.rect(258, 145, 3, 4, '#FFFFFF');
}

function east(scene: Scene): void {
  drawRidge(scene.far, [[-2, 100], [40, 70], [90, 80], [140, 60], [160, 152], [-2, 152]], '#CCCCFF', '#9999CC', 11);
  // Half Dome up the valley: the sheer face on the left under its visor, the rounded back to the right.
  drawRock(scene.far, [[150, 152], [158, 90], [162, 40], [168, 24], [180, 14], [206, 8], [232, 6], [258, 12], [282, 28], [300, 52], [322, 80], [322, 152]], {
    seed: 77,
    cracks: 12,
    shade: [
      // The sheer northwest face in full shade, fading into the rounded back with a dither.
      { shape: [[150, 152], [158, 90], [162, 40], [168, 24], [180, 14], [196, 11], [190, 60], [186, 152]], solid: true },
      { shape: [[186, 152], [190, 60], [196, 11], [212, 8], [206, 60], [202, 152]] },
    ],
    lit: [[[232, 6], [258, 12], [282, 28], [300, 52], [322, 80], [322, 152], [250, 152], [236, 60]]],
    streaks: [{ x: 162, y: 40, length: 100, width: 3 }, { x: 168, y: 28, length: 110, width: 4 }, { x: 176, y: 20, length: 90, width: 2 }],
    roofs: [{ x: 170, y: 22, width: 14 }], // the visor
    ledges: [{ x: 240, y: 40, width: 10 }, { x: 280, y: 60, width: 12 }],
    lines: [[[196, 11], [192, 50], [189, 100], [186, 152]]],
    longCracks: [{ x: 210, y: 14, length: 60 }, { x: 226, y: 10, length: 80 }],
  });
  const random = seededRandom(78);
  for (const [x, height] of [[8, 80], [160, 76], [290, 96], [312, 70]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, PATH, PATH_SPECK, 79);
  drawPebbles(scene.near, GROUND, 8, 80);
  drawTufts(scene.near, GROUND, 20, 81);
  degnans(scene);
  dumpsterYard(scene);
}

export const background: BackgroundScript = {
  location: 'yosemite_village',
  sky: '#CCFFFF',
  screens: [west, east],
};
