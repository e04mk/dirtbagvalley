// Camp 4 (Sunnyside Walk-In), two screens. West: the entrance sign, bulletin board, communal fire
// and bear boxes under the Camp 4 Wall. East: Columbia Boulder and the YOSAR site under Upper
// Yosemite Falls and Lost Arrow Spire. Ground line at y 158 (contracts section 7).
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import type { Layer } from '../../tools/art/layer';
import { drawRock, drawRidge, drawTalus } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import {
  drawGround, drawTufts, drawPebbles, woodenSign, bulletinBoard, bearBox, picnicTable, fireRing, domeTent, boulder, prop, slackline,
} from '../../tools/art/scenery/props';
import { cycleIndices } from '../../tools/art/palette';
import { seededRandom } from '../../tools/art/random';

const GROUND = 158;
const DIRT = '#CC9966';
const DIRT_SPECK = '#996633';

/** Pines along the back of the camp: [x, height]. */
function pines(layer: Layer, trees: [number, number][], seed: number): void {
  const random = seededRandom(seed);
  for (const [x, height] of trees) drawPine(layer, x, GROUND, height, 12 + Math.floor(height / 9), random);
}

function west(scene: Scene): void {
  drawRidge(scene.far, [[150, 160], [190, 52], [236, 38], [276, 46], [322, 30], [322, 160]], '#CCCCFF', '#9999CC');
  // The Camp 4 Wall: steep on the left and cropped by the top edge, stepping down to the right.
  // Extended 8px further up (to -10) at its tallest, so the taller top rows show more wall, not sky.
  drawRock(scene.far, [[-2, 160], [-2, -10], [72, -10], [96, 18], [128, 24], [166, 38], [206, 54], [248, 70], [290, 80], [322, 86], [322, 160]], {
    seed: 41,
    cracks: 28,
    lit: [[[-2, -10], [40, -10], [24, 160], [-2, 160]]],
    shade: [
      { shape: [[56, -10], [72, -10], [96, 18], [104, 68], [96, 160], [70, 160], [66, 68]] },
      { shape: [[72, -10], [96, 18], [100, 48], [86, 38]], solid: true },
    ],
    lines: [[[72, -10], [84, 48], [90, 98], [92, 160]]],
    roofs: [{ x: 110, y: 48, width: 14 }, { x: 30, y: 78, width: 12 }, { x: 180, y: 78, width: 10 }, { x: 250, y: 98, width: 12 }],
    ledges: [{ x: 14, y: 44, width: 14 }, { x: 128, y: 66, width: 12 }, { x: 206, y: 88, width: 14 }, { x: 40, y: 112, width: 10 }],
    streaks: [{ x: 22, y: 12, length: 100, width: 4 }, { x: 118, y: 26, length: 90, width: 5 }, { x: 160, y: 42, length: 70, width: 3 }, { x: 230, y: 66, length: 60, width: 4 }],
    longCracks: [{ x: 46, y: -8, length: 120 }, { x: 140, y: 32, length: 100 }, { x: 196, y: 52, length: 90 }, { x: 270, y: 76, length: 70 }],
  });
  drawTalus(scene.far, 0, 320, GROUND - 1, 43);

  // The 172 pine is the slackline's east anchor (camp4_slackline hotspot, x 120-170).
  pines(scene.near, [[6, 88], [64, 74], [118, 66], [172, 62], [214, 92], [304, 80]], 44);
  drawGround(scene.near, GROUND, DIRT, DIRT_SPECK, 45);
  drawPebbles(scene.near, GROUND, 18, 47);
  drawTufts(scene.near, GROUND, 40, 46);

  woodenSign(scene.near, 36, GROUND, ['SUNNYSIDE', 'WALK-IN'], 8);
  bulletinBoard(scene.near, 70, GROUND);
  // The table stands left of the slackline's middle so the two do not sit stacked on top of each other.
  picnicTable(scene.near, 106, GROUND);
  // Log benches around the communal fire.
  prop(scene.near, 166, GROUND - 5, 12, 6, (part) => { part.rect(1, 1, 10, 4, '#996633'); part.px(2, 2, '#663300'); });
  prop(scene.near, 200, GROUND - 5, 12, 6, (part) => { part.rect(1, 1, 10, 4, '#996633'); part.px(9, 2, '#663300'); });
  // The slackline (camp4_slackline hotspot): tied hip-height between the 118 and 172 pines, sagging
  // just clear of the picnic table's top. Blue 1-inch webbing, red tree-protection pads (both
  // colours have a night remap, unlike the fire's oranges, so the line darkens properly at night).
  slackline(scene.near, 118, 172, 138, 6, '#3366CC', '#CC0000');
  fireRing(scene.near, 189, GROUND);
  bearBox(scene.near, 230, GROUND, 27, true);
  bearBox(scene.near, 258, GROUND, 27, false);
  domeTent(scene.near, 284, GROUND, '#CC6633', '#993300');
}

/** Upper Yosemite Falls: white water with cycling streaks, falling into spray. */
function waterfall(layer: Layer, centreX: number, top: number, bottom: number): void {
  const water = cycleIndices('water');
  for (let y = top; y < bottom; y++) {
    const width = 4 + Math.floor((y - top) / 30);
    const left = centreX - Math.floor(width / 2) + Math.round(Math.sin(y * 0.08));
    for (let i = 0; i < width; i++) {
      // Diagonal bands of the cycling colours; rotating them makes the water run.
      const band = (y + i * 2) % 5;
      layer.px(left + i, y, band < water.length ? water[band] : '#FFFFFF');
    }
  }
  const random = seededRandom(77);
  for (let i = 0; i < 60; i++) {
    const x = centreX - 9 + Math.floor(random() * 19);
    const y = bottom - 4 + Math.floor(random() * 8) - Math.floor(Math.abs(x - centreX) / 3);
    layer.px(x, y, random() < 0.5 ? '#FFFFFF' : water[0]);
  }
}

function east(scene: Scene): void {
  // The east wall's left shoulder (x 118) touched the old top edge; extended to -10 so the new
  // rows show more of the buttress instead of blank sky.
  drawRock(scene.far, [[-2, 160], [-2, 30], [40, 20], [86, 12], [118, -10], [322, -10], [322, 160]], {
    seed: 51,
    cracks: 26,
    lit: [[[240, -10], [322, -10], [322, 160], [262, 160], [250, 78]]],
    shade: [
      // The dark alcove behind the falls.
      { shape: [[128, -10], [178, -10], [186, 44], [180, 92], [170, 126], [146, 128], [136, 94], [126, 42]] },
      { shape: [[142, -10], [166, -10], [172, 38], [166, 78], [162, 116], [150, 116], [144, 72], [138, 32]], solid: true, colour: '#999999' },
      // The gully behind Lost Arrow Spire.
      { shape: [[204, 22], [220, 12], [226, 44], [224, 88], [222, 120], [202, 120], [199, 78]], solid: true, colour: '#999999' },
    ],
    roofs: [{ x: 40, y: 58, width: 12 }, { x: 250, y: 52, width: 14 }, { x: 96, y: 96, width: 10 }, { x: 286, y: 104, width: 10 }],
    ledges: [{ x: 56, y: 42, width: 14 }, { x: 250, y: 38, width: 16 }, { x: 16, y: 104, width: 12 }, { x: 280, y: 78, width: 12 }],
    streaks: [{ x: 20, y: 38, length: 90, width: 4 }, { x: 70, y: 24, length: 100, width: 5 }, { x: 104, y: 14, length: 80, width: 3 }, { x: 244, y: 18, length: 110, width: 5 }, { x: 292, y: 16, length: 100, width: 4 }],
    longCracks: [{ x: 88, y: 20, length: 110 }, { x: 236, y: 14, length: 120 }, { x: 302, y: 18, length: 100 }],
  });
  // Lost Arrow Spire: a thin detached pinnacle standing in its gully.
  drawRock(scene.far, [[204, 118], [205, 68], [207, 42], [209, 28], [211, 22], [214, 30], [216, 48], [218, 78], [219, 118]], {
    seed: 53, cracks: 2, shade: [{ shape: [[212, 22], [222, 22], [222, 118], [212, 118]] }],
  });
  // The falls now starts 8px higher too, since the extra rows give it more cliff to fall down.
  waterfall(scene.far, 154, -8, 120);
  drawTalus(scene.far, 0, 320, GROUND - 1, 54);

  pines(scene.near, [[8, 70], [118, 96], [176, 84], [226, 70], [312, 90]], 55);
  drawOak(scene.near, 280, GROUND, seededRandom(56));
  drawGround(scene.near, GROUND, DIRT, DIRT_SPECK, 57);
  drawPebbles(scene.near, GROUND, 18, 60);
  drawTufts(scene.near, GROUND, 40, 58);

  // Columbia Boulder, the Camp 4 test piece, with chalked holds.
  // Its overhanging west face leans out over a dark undercut.
  boulder(scene.near, 22, GROUND - 40, [[10, 40], [3, 30], [1, 18], [8, 8], [20, 2], [42, 0], [60, 6], [70, 20], [74, 40]], 59,
    [[24, 3, 28, 20], [28, 20, 26, 30], [48, 1, 45, 15], [58, 16, 63, 36], [12, 10, 20, 12]], [[14, 16], [20, 12], [30, 9], [38, 14], [46, 8], [53, 20]]);
  for (let y = 0; y < 8; y++) scene.near.rect(34 - y, GROUND - 1 - y, 2 + y, 1, (y % 2 === 0) ? '#888888' : '#999999');
  woodenSign(scene.near, 204, GROUND, ['YOSAR'], 10);
  domeTent(scene.near, 224, GROUND, '#FFCC33', '#CC9933');
  bearBox(scene.near, 262, GROUND, 27, false);
}

export const background: BackgroundScript = {
  location: 'camp4',
  sky: '#CCFFFF',
  screens: [west, east],
  // Firelight around the ring; the flames themselves are the fx_campfire prop (Location.props).
  nightGlows: [[{ x: 189, y: GROUND - 3, radius: 20 }], []],
};
