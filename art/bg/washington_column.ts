// Washington Column, one screen: the steep, golden east face, cropped by the top, with Astroman
// climbing its long, clean crack system straight up the middle (route x 160, top y 10): the Enduro
// Corner low down and the Harding Slot, a dark chimney slot, high up.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawRidge, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles } from '../../tools/art/scenery/props';
import { seededRandom } from '../../tools/art/random';

const GROUND = 158;

function screen(scene: Scene): void {
  drawRidge(scene.far, [[250, 160], [276, 48], [322, 38], [322, 160]], '#CCCCFF', '#9999CC', 21);
  // The column: a tall pillar filling most of the screen, its left side in shade. Extended to
  // -10 at the top so the new rows add more column instead of a flat sky band.
  drawRock(scene.far, [[10, 160], [18, 68], [26, -10], [270, -10], [278, 78], [290, 160]], {
    seed: 211,
    cracks: 22,
    shade: [
      { shape: [[10, 160], [18, 68], [26, -10], [70, -10], [66, 160]], solid: true },
      { shape: [[66, -10], [100, -10], [96, 160], [66, 160]] },
    ],
    lit: [[[180, -10], [270, -10], [278, 78], [290, 160], [190, 160]]],
    roofs: [{ x: 110, y: 98, width: 14 }, { x: 200, y: 48, width: 16 }],
    ledges: [{ x: 120, y: 128, width: 14 }, { x: 220, y: 108, width: 14 }],
    streaks: [{ x: 120, y: -10, length: 130, width: 4 }, { x: 236, y: -8, length: 120, width: 3 }],
    longCracks: [{ x: 90, y: -8, length: 150 }, { x: 250, y: -8, length: 140 }],
  });
  // The Harding Slot: a dark chimney slot high on the route.
  for (let y = 30; y < 52; y++) {
    for (let x = 158; x < 166; x++) if ((x + y) % 2 === 0 || x < 161) scene.far.px(x, y, x === 158 ? '#000000' : '#666666');
  }
  // Astroman: the long clean crack straight up the middle.
  drawRouteLine(scene.far, [[160, 158], [159, 128], [161, 98], [160, 68], [161, 38], [160, 18]], 212);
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
