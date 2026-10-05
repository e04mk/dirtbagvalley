// Cookie Cliff, one screen: a steep, clean, shady wall in the Merced canyon with big vertical corners.
// Outer Limits climbs the corner in the middle: a chalked hand crack from the ground (x 158) to
// the top (y 20). The crag data's route.x and route.topY match this line.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles } from '../../tools/art/scenery/props';
import { seededRandom } from '../../tools/art/random';

const GROUND = 158;

function screen(scene: Scene): void {
  // Steep and tall: the wall fills the screen, cropped by the top, a strip of sky on the right.
  // Extended to -10 so the new rows add more wall instead of a flat sky band.
  drawRock(scene.far, [[-2, 160], [-2, -10], [260, -10], [276, 38], [290, 98], [300, 160]], {
    seed: 141,
    cracks: 20,
    shade: [
      // The right wall of the Outer Limits corner is in shade; its left wall catches the light.
      { shape: [[160, -10], [260, -10], [276, 38], [290, 98], [300, 160], [160, 160]] },
      { shape: [[160, -10], [176, -10], [178, 160], [160, 160]], solid: true },
    ],
    lit: [[[40, -10], [158, -10], [158, 160], [60, 160]]],
    lines: [[[160, -10], [160, 160]], [[60, -10], [66, 160]]], // the corner edges
    roofs: [{ x: 90, y: 68, width: 18 }, { x: 200, y: 44, width: 16 }],
    ledges: [{ x: 20, y: 118, width: 16 }, { x: 220, y: 128, width: 18 }],
    streaks: [{ x: 110, y: -10, length: 130, width: 4 }, { x: 230, y: -8, length: 110, width: 5 }, { x: 30, y: 18, length: 90, width: 3 }],
    longCracks: [{ x: 240, y: -8, length: 140 }, { x: 36, y: 28, length: 110 }],
  });
  // Outer Limits: the hand crack in the back of the corner.
  drawRouteLine(scene.far, [[158, 158], [158, 118], [157, 78], [158, 48], [158, 28]], 142);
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
