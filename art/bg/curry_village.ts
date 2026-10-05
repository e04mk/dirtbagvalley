// Curry Village, two screens under the Glacier Point apron. West: the Mountain Shop with the
// Mountaineering School's board, then canvas tent cabins. East: the Pizza Deck (building, deck with a
// railing, striped umbrellas) and the shower house. Positions are sent to content for the hotspots.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawTalus } from '../../tools/art/scenery/granite';
import { drawPine } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles, prop, planks } from '../../tools/art/scenery/props';
import { shingleRoof, boardWall, stoneWall, windowPane, door, signBoard, porch } from '../../tools/art/scenery/buildings';
import { seededRandom } from '../../tools/art/random';

const GROUND = 158;

/**
 * The Glacier Point apron: big clean slabs cut by long diagonal slab edges, cropped by the top.
 * The top edge (old -2) is extended to -10 so the new rows add more apron, not a flat sky band.
 */
function apron(scene: Scene, seed: number, shifted: number): void {
  drawRock(scene.far, [[-2, 160], [-2, 28], [60, 16], [120, -10], [322, -10], [322, 160]], {
    seed,
    cracks: 20,
    lit: [[[100 - shifted, 160], [180 - shifted, 68], [322, 38], [322, 160]]],
    shade: [{ shape: [[-2, 28], [60, 16], [90, 12], [60, 160], [-2, 160]] }],
    // The apron's slab edges: long black lines running up to the right.
    lines: [
      [[40 - shifted, 160], [120 - shifted, 98], [220 - shifted, 58], [322, 38]],
      [[120 - shifted, 160], [190 - shifted, 118], [270 - shifted, 88], [322, 78]],
      [[210 - shifted, 160], [260 - shifted, 132], [322, 114]],
    ],
    roofs: [{ x: 60, y: 38, width: 16 }, { x: 200, y: 28, width: 12 }],
    streaks: [{ x: 150, y: -10, length: 90, width: 4 }, { x: 250, y: -8, length: 70, width: 3 }, { x: 30, y: 38, length: 80, width: 3 }],
  });
  drawTalus(scene.far, 0, 320, GROUND - 1, seed + 1);
}

/** A canvas tent cabin: cream canvas on a wooden platform, with a door flap and a stovepipe. */
function tentCabin(scene: Scene, left: number): void {
  prop(scene.near, left, GROUND - 32, 40, 33, (part) => {
    part.poly([[0, 12], [20, 0], [39, 12]], '#CCCC99'); // the canvas roof
    part.rect(2, 12, 36, 16, '#FFFFCC'); // canvas walls
    part.rect(0, 28, 40, 4, '#996633'); // the wooden platform
  });
  scene.near.rect(left + 16, GROUND - 19, 8, 15, '#996633'); // door flap
  scene.near.rect(left + 17, GROUND - 18, 6, 6, '#99CCFF');
  scene.near.rect(left + 4, GROUND - 18, 8, 5, '#FFFFFF'); // a little window
  scene.near.rect(left + 30, GROUND - 38, 2, 8, '#333333'); // stovepipe
  scene.near.px(left + 20, GROUND - 32, '#999966'); // the ridge pole
}

function west(scene: Scene): void {
  apron(scene, 171, 0);
  const random = seededRandom(172);
  for (const [x, height] of [[196, 84], [316, 90]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CC9966', '#996633', 173);
  drawPebbles(scene.near, GROUND, 10, 174);
  drawTufts(scene.near, GROUND, 24, 175);

  // The Mountain Shop: x 8-138, a rustic shingled building with gear in the window.
  const left = 8;
  const top = GROUND - 50;
  prop(scene.near, left, top, 131, 51, (part) => {
    shingleRoof(part, 6, 0, 118, 14, 6, '#663300', '#330000');
    boardWall(part, 6, 15, 118, 26, '#CC9966', '#996633', 4);
    stoneWall(part, 6, 41, 118, 9, 176);
  });
  signBoard(scene.near, left + 65, top + 2, 'MOUNTAIN SHOP', '#336633', '#FFFFFF');
  windowPane(scene.near, left + 12, top + 19, 30, 18, 3, 1);
  windowPane(scene.near, left + 88, top + 19, 30, 18, 3, 1);
  // Gear on show in the windows: a coiled rope, a pack and a pair of purple shoes.
  scene.near.rect(left + 15, top + 29, 6, 6, '#00CCCC');
  scene.near.rect(left + 24, top + 25, 7, 10, '#CC0000');
  scene.near.rect(left + 92, top + 32, 9, 3, '#993399');
  scene.near.rect(left + 104, top + 26, 3, 9, '#FFCC00');
  door(scene.near, left + 58, top + 19, 14, 31, '#663300', true);
  porch(scene.near, left + 4, top + 15, 123, 26, 5, '#663300');
  // The Mountaineering School's board on its own post (x 144-200), a coil of rope hung from the post.
  prop(scene.near, 170, GROUND - 26, 6, 27, (part) => part.rect(1, 1, 4, 25, '#663300'));
  signBoard(scene.near, 173, GROUND - 48, 'CLIMBING', '#FFFFCC', '#000000');
  signBoard(scene.near, 173, GROUND - 37, 'SCHOOL', '#FFFFCC', '#000000');
  prop(scene.near, 175, GROUND - 22, 10, 12, (part) => part.ellipse(4, 6, 3, 5, '#00CCCC'));

  // Canvas tent cabins: x 204-320.
  for (const x of [204, 244, 284]) tentCabin(scene, x);
}

function east(scene: Scene): void {
  apron(scene, 181, 60);
  const random = seededRandom(182);
  for (const [x, height] of [[180, 80], [308, 96]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CC9966', '#996633', 183);
  drawPebbles(scene.near, GROUND, 10, 184);
  drawTufts(scene.near, GROUND, 24, 185);

  // The Pizza Deck: x 6-170, the building behind, the deck with its railing and umbrellas in front.
  prop(scene.near, 6, GROUND - 46, 145, 47, (part) => {
    shingleRoof(part, 6, 0, 132, 12, 6, '#663300', '#330000');
    planks(part, 6, 13, 132, 33, '#CC9966', '#996633');
  });
  signBoard(scene.near, 78, GROUND - 44, 'PIZZA DECK', '#CC0000', '#FFFFFF');
  windowPane(scene.near, 18, GROUND - 30, 20, 12, 2, 1);
  windowPane(scene.near, 118, GROUND - 30, 20, 12, 2, 1);
  // The deck: planks at the front, a railing, and red-and-white umbrellas over the tables.
  prop(scene.near, 2, GROUND - 16, 170, 17, (part) => {
    part.rect(1, 12, 168, 4, '#996633');
    part.rect(1, 1, 168, 2, '#663300');
    for (let x = 3; x < 168; x += 7) part.rect(x, 3, 1, 9, '#663300');
  });
  for (const x of [10, 124]) { // clear of the sign in the middle
    prop(scene.near, x, GROUND - 42, 28, 30, (part) => {
      part.poly([[0, 8], [14, 0], [27, 8]], '#CC0000');
      for (let i = 2; i < 26; i += 6) part.poly([[i, 8], [14, 0], [i + 3, 8]], '#FFFFFF');
      part.rect(13, 8, 2, 20, '#663300');
    });
  }

  // The shower house: x 200-290, stone and board, two doors, steam from a vent.
  prop(scene.near, 200, GROUND - 40, 91, 41, (part) => {
    shingleRoof(part, 4, 0, 82, 10, 4, '#336633', '#003300');
    boardWall(part, 4, 11, 82, 20, '#CCCC99', '#999966', 5);
    stoneWall(part, 4, 31, 82, 9, 186);
  });
  signBoard(scene.near, 245, GROUND - 38, 'SHOWERS', '#FFFFFF', '#3366CC');
  door(scene.near, 214, GROUND - 26, 12, 26, '#336633', false);
  door(scene.near, 264, GROUND - 26, 12, 26, '#336633', false);
  windowPane(scene.near, 236, GROUND - 24, 18, 8, 3, 1);
  for (const [x, y] of [[244, 120], [246, 116], [243, 113], [245, 109]]) scene.near.px(x, y, '#FFFFFF'); // steam
}

export const background: BackgroundScript = {
  location: 'curry_village',
  sky: '#CCFFFF',
  screens: [west, east],
};
