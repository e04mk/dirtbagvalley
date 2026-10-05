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

const GROUND = 158;
const PATH = '#CCCC99';
const PATH_SPECK = '#999966';

/** A narrow ranger-station front, squeezed in left of the store (hotspot x 4-34, y 96-150). */
function visitorCenter(scene: Scene): void {
  prop(scene.near, 2, 100, 30, 56, (part) => {
    shingleRoof(part, 2, 0, 22, 8, 4, '#336633', '#003300');
    boardWall(part, 2, 8, 22, 24, '#999999', '#666666');
    stoneWall(part, 2, 32, 22, 20, 91);
  });
  signBoard(scene.near, 17, 102, 'NPS', '#FFFFCC', '#003300');
  windowPane(scene.near, 6, 116, 10, 12, 2, 2);
  door(scene.near, 20, 116, 10, 26, '#336633', true);
  // The weather board: a small pinned card, for the forecast the ranger posts each evening.
  prop(scene.near, 20, 138, 10, 14, (part) => part.rect(1, 0, 8, 13, '#996633'));
  scene.near.rect(22, 141, 6, 5, '#FFFFFF');
  scene.near.rect(23, 142, 4, 1, '#3366CC');
  scene.near.rect(23, 144, 3, 1, '#3366CC');
}

function villageStore(scene: Scene): void {
  // Hotspot x 40-160, y 90-150. The building is a little wider than the door hotspot.
  const left = 34; // shifted right from the screen edge to leave room for the Visitor Center
  prop(scene.near, left, 92, 145, 67, (part) => {
    shingleRoof(part, 8, 0, 128, 16, 7, '#663300', '#330000');
    boardWall(part, 8, 17, 128, 34, '#996633', '#663300');
    stoneWall(part, 8, 51, 128, 15, 81);
  });
  signBoard(scene.near, left + 72, 94, 'VILLAGE STORE', '#FFFFCC', '#000000');
  // Big shop windows either side of the glass double doors.
  windowPane(scene.near, left + 14, 114, 20, 16, 2, 2);
  windowPane(scene.near, left + 38, 114, 20, 16, 2, 2);
  windowPane(scene.near, left + 88, 114, 20, 16, 2, 2);
  windowPane(scene.near, left + 112, 114, 20, 16, 2, 2);
  door(scene.near, left + 62, 114, 11, 29, '#663300', true);
  door(scene.near, left + 73, 114, 11, 29, '#663300', true);
  // Posters in the windows: a SALE card and a bear warning.
  scene.near.rect(left + 16, 124, 6, 4, '#FFFFFF');
  scene.near.rect(left + 17, 125, 4, 1, '#CC0000');
  scene.near.rect(left + 114, 123, 5, 5, '#FFCC00');
  scene.near.px(left + 116, 125, '#000000');
  porch(scene.near, left + 4, 109, 137, 36, 6, '#663300');
  // Steps up to the door.
  scene.near.rect(left + 58, 143, 30, 1, '#000000');
  scene.near.rect(left + 58, 144, 30, 3, '#BBBBBB');
}

function recyclingBins(scene: Scene): void {
  // Hotspot x 188-232, y 122-150: three bins and a sign on a post.
  const bins: [number, string][] = [[189, '#3366CC'], [204, '#339933'], [219, '#888888']];
  for (const [x, colour] of bins) {
    prop(scene.near, x - 1, 137, 16, 22, (part) => {
      part.rect(1, 3, 13, 18, colour);
      part.rect(0, 1, 15, 3, colour); // lid
    });
    scene.near.rect(x, 141, 13, 1, '#000000'); // lid line
    scene.near.rect(x + 4, 139, 5, 1, '#000000'); // slot
  }
  // A white can drawn on the blue bin, and a recycling arrow on the green one.
  scene.near.rect(194, 145, 3, 5, '#FFFFFF');
  scene.near.px(208, 146, '#FFFFFF');
  scene.near.rect(207, 147, 3, 1, '#FFFFFF');
  scene.near.rect(208, 148, 3, 1, '#FFFFFF');
  signBoard(scene.near, 210, 126, 'RECYCLE', '#FFFFFF', '#006600');
}

function west(scene: Scene): void {
  drawRidge(scene.far, [[200, 160], [240, 68], [280, 58], [322, 66], [322, 160]], '#CCCCFF', '#9999CC', 9);
  // The Royal Arches: granite cropped by the top, with the great curving arch bands.
  drawRock(scene.far, [[-2, 160], [-2, 26], [60, 18], [140, 24], [210, 38], [262, 64], [292, 98], [300, 160]], {
    seed: 71,
    cracks: 14,
    lit: [[[-2, 26], [60, 18], [100, 20], [60, 160], [-2, 160]]],
    arches: [
      { centreX: 140, centreY: 158, radiusX: 140, radiusY: 128, from: 0.35, to: 2.8, shadow: true },
      { centreX: 140, centreY: 158, radiusX: 120, radiusY: 108, from: 0.4, to: 2.75, shadow: true },
      { centreX: 140, centreY: 158, radiusX: 100, radiusY: 88, from: 0.45, to: 2.7, shadow: true },
      { centreX: 140, centreY: 158, radiusX: 80, radiusY: 68, from: 0.5, to: 2.6, colour: '#888888' },
    ],
    streaks: [{ x: 40, y: 28, length: 90, width: 4 }, { x: 200, y: 44, length: 70, width: 3 }, { x: 110, y: 22, length: 50, width: 3 }],
    ledges: [{ x: 20, y: 64, width: 10 }, { x: 230, y: 78, width: 12 }],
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
  prop(scene.near, left, 96, 127, 63, (part) => {
    shingleRoof(part, 6, 0, 114, 14, 6, '#336633', '#003300');
    boardWall(part, 6, 15, 114, 27, '#CC9966', '#996633', 5);
    stoneWall(part, 6, 42, 114, 20, 82);
  });
  signBoard(scene.near, left + 63, 98, "DEGNAN'S DELI", '#FFFFFF', '#CC0000');
  windowPane(scene.near, left + 12, 116, 30, 18, 3, 2);
  windowPane(scene.near, left + 84, 116, 30, 18, 3, 2);
  door(scene.near, left + 54, 116, 14, 42, '#336633', true);
  // Red and white awnings over the windows.
  for (const x of [left + 10, left + 82]) {
    prop(scene.near, x - 1, 110, 36, 7, (part) => {
      for (let i = 0; i < 34; i++) part.rect(1 + i, 1, 1, 5, Math.floor(i / 3) % 2 === 0 ? '#CC0000' : '#FFFFFF');
    });
  }
  // An OPEN card in the window.
  scene.near.rect(left + 14, 124, 25, 9, '#000000');
  scene.near.rect(left + 15, 125, 23, 7, '#FFFFFF');
  drawText(scene.near, 'OPEN', left + 15, 125, '#CC0000');
  // A picnic table out front.
  prop(scene.near, 150, 146, 30, 13, (part) => {
    part.rect(1, 1, 28, 3, '#996633');
    part.rect(4, 4, 2, 8, '#663300');
    part.rect(24, 4, 2, 8, '#663300');
    part.rect(0, 7, 30, 2, '#996633');
  });
}

function dumpsterYard(scene: Scene): void {
  // A board fence closes off the back of Degnan's; the dumpster stands in front of it
  // (hotspot x 196-244, y 118-150).
  prop(scene.near, 186, 130, 90, 29, (part) => boardWall(part, 1, 1, 88, 27, '#996633', '#663300', 3));
  prop(scene.near, 194, 128, 52, 31, (part) => {
    part.rect(1, 6, 50, 24, '#336633');
    part.poly([[0, 7], [3, 1], [49, 1], [51, 7]], '#003300'); // the heavy lid, propped a little
  });
  scene.near.rect(198, 142, 44, 1, '#003300');
  scene.near.rect(198, 152, 44, 1, '#003300');
  drawText(scene.near, 'NO FOOD', 199, 144, '#FFFFFF');
  // Trash that missed: a pizza box and a cup on the ground.
  scene.near.rect(248, 154, 8, 3, '#FFFFFF');
  scene.near.rect(248, 154, 8, 1, '#CC0000');
  scene.near.rect(258, 153, 3, 4, '#FFFFFF');
}

function east(scene: Scene): void {
  drawRidge(scene.far, [[-2, 108], [40, 78], [90, 88], [140, 68], [160, 160], [-2, 160]], '#CCCCFF', '#9999CC', 11);
  // Half Dome up the valley: the sheer face on the left under its visor, the rounded back to the right.
  drawRock(scene.far, [[150, 160], [158, 98], [162, 48], [168, 32], [180, 22], [206, 16], [232, 14], [258, 20], [282, 36], [300, 60], [322, 88], [322, 160]], {
    seed: 77,
    cracks: 12,
    shade: [
      // The sheer northwest face in full shade, fading into the rounded back with a dither.
      { shape: [[150, 160], [158, 98], [162, 48], [168, 32], [180, 22], [196, 19], [190, 68], [186, 160]], solid: true },
      { shape: [[186, 160], [190, 68], [196, 19], [212, 16], [206, 68], [202, 160]] },
    ],
    lit: [[[232, 14], [258, 20], [282, 36], [300, 60], [322, 88], [322, 160], [250, 160], [236, 68]]],
    streaks: [{ x: 162, y: 48, length: 100, width: 3 }, { x: 168, y: 36, length: 110, width: 4 }, { x: 176, y: 28, length: 90, width: 2 }],
    roofs: [{ x: 170, y: 30, width: 14 }], // the visor
    ledges: [{ x: 240, y: 48, width: 10 }, { x: 280, y: 68, width: 12 }],
    lines: [[[196, 19], [192, 58], [189, 108], [186, 160]]],
    longCracks: [{ x: 210, y: 22, length: 60 }, { x: 226, y: 18, length: 80 }],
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
