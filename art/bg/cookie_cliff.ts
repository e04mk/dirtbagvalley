// Cookie Cliff, one screen: a steep, clean, shady wall in the Merced canyon with big vertical corners.
// Outer Limits climbs the corner in the middle: a chalked hand crack from the ground (x 158) to
// the top (y 20). The crag data's route.x and route.topY match this line.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles } from '../../tools/art/scenery/props';
import { seededRandom } from '../../tools/art/random';

const GROUND = 150;

function screen(scene: Scene): void {
  // Steep and tall: the wall fills the screen, cropped by the top, a strip of sky on the right.
  drawRock(scene.far, [[-2, 152], [-2, -2], [260, -2], [276, 30], [290, 90], [300, 152]], {
    seed: 141,
    cracks: 20,
    shade: [
      // The right wall of the Outer Limits corner is in shade; its left wall catches the light.
      { shape: [[160, -2], [260, -2], [276, 30], [290, 90], [300, 152], [160, 152]] },
      { shape: [[160, -2], [176, -2], [178, 152], [160, 152]], solid: true },
    ],
    lit: [[[40, -2], [158, -2], [158, 152], [60, 152]]],
    lines: [[[160, -2], [160, 152]], [[60, -2], [66, 152]]], // the corner edges
    roofs: [{ x: 90, y: 60, width: 18 }, { x: 200, y: 36, width: 16 }],
    ledges: [{ x: 20, y: 110, width: 16 }, { x: 220, y: 120, width: 18 }],
    streaks: [{ x: 110, y: -2, length: 130, width: 4 }, { x: 230, y: 0, length: 110, width: 5 }, { x: 30, y: 10, length: 90, width: 3 }],
    longCracks: [{ x: 240, y: 0, length: 140 }, { x: 36, y: 20, length: 110 }],
  });
  // Outer Limits: the hand crack in the back of the corner.
  drawRouteLine(scene.far, [[158, 150], [158, 110], [157, 70], [158, 40], [158, 20]], 142);
  drawTalus(scene.far, 0, 300, GROUND - 1, 143);

  const random = seededRandom(144);
  for (const [x, height] of [[10, 100], [70, 70], [290, 96], [312, 110]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CC9966', '#996633', 145);
  drawPebbles(scene.near, GROUND, 14, 146);
  drawTufts(scene.near, GROUND, 30, 147);
}

export const background: BackgroundScript = {
  location: 'cookie_cliff',
  sky: '#CCFFFF',
  screens: [screen],
};
