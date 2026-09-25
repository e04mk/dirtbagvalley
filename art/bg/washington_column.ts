// Washington Column, one screen: the steep, golden east face, cropped by the top, with Astroman
// climbing its long, clean crack system straight up the middle (route x 160, top y 10): the Enduro
// Corner low down and the Harding Slot, a dark chimney slot, high up.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawRidge, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles } from '../../tools/art/scenery/props';
import { seededRandom } from '../../tools/art/random';

const GROUND = 150;

function screen(scene: Scene): void {
  drawRidge(scene.far, [[250, 152], [276, 40], [322, 30], [322, 152]], '#CCCCFF', '#9999CC', 21);
  // The column: a tall pillar filling most of the screen, its left side in shade.
  drawRock(scene.far, [[10, 152], [18, 60], [26, -2], [270, -2], [278, 70], [290, 152]], {
    seed: 211,
    cracks: 22,
    shade: [
      { shape: [[10, 152], [18, 60], [26, -2], [70, -2], [66, 152]], solid: true },
      { shape: [[66, -2], [100, -2], [96, 152], [66, 152]] },
    ],
    lit: [[[180, -2], [270, -2], [278, 70], [290, 152], [190, 152]]],
    roofs: [{ x: 110, y: 90, width: 14 }, { x: 200, y: 40, width: 16 }],
    ledges: [{ x: 120, y: 120, width: 14 }, { x: 220, y: 100, width: 14 }],
    streaks: [{ x: 120, y: -2, length: 130, width: 4 }, { x: 236, y: 0, length: 120, width: 3 }],
    longCracks: [{ x: 90, y: 0, length: 150 }, { x: 250, y: 0, length: 140 }],
  });
  // The Harding Slot: a dark chimney slot high on the route.
  for (let y = 22; y < 44; y++) {
    for (let x = 158; x < 166; x++) if ((x + y) % 2 === 0 || x < 161) scene.far.px(x, y, x === 158 ? '#000000' : '#666666');
  }
  // Astroman: the long clean crack straight up the middle.
  drawRouteLine(scene.far, [[160, 150], [159, 120], [161, 90], [160, 60], [161, 30], [160, 10]], 212);
  drawTalus(scene.far, 0, 300, GROUND - 1, 213);
  const random = seededRandom(214);
  for (const [x, height] of [[4, 90], [300, 104], [316, 84]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CC9966', '#996633', 215);
  drawPebbles(scene.near, GROUND, 12, 216);
  drawTufts(scene.near, GROUND, 24, 217);
}

export const background: BackgroundScript = {
  location: 'washington_column',
  sky: '#CCFFFF',
  screens: [screen],
};
