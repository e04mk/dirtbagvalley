// The Manure Pile Buttress, one screen: a broken, sunny buttress with oaks on its ledges, and two
// chalked routes, nearly straight up from the ground: After Six (x 104, top y 26) and Nutcracker
// (x 214, top y 22).
// The crag data's route.x and route.topY match these lines.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawRidge, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles } from '../../tools/art/scenery/props';
import { seededRandom } from '../../tools/art/random';

const GROUND = 150;

function screen(scene: Scene): void {
  drawRidge(scene.far, [[-2, 152], [-2, 50], [40, 36], [80, 44], [80, 152]], '#CCCCFF', '#9999CC', 19);
  drawRidge(scene.far, [[250, 152], [270, 40], [322, 30], [322, 152]], '#CCCCFF', '#9999CC', 20);
  // The buttress: a lumpy, stepped lower-angle face, lit from the left.
  drawRock(scene.far, [[20, 152], [34, 100], [56, 60], [80, 30], [110, 16], [160, 10], [210, 14], [248, 30], [270, 70], [290, 152]], {
    seed: 131,
    cracks: 14,
    lit: [[[20, 152], [34, 100], [56, 60], [80, 30], [110, 16], [150, 12], [140, 152]]],
    shade: [{ shape: [[240, 26], [270, 70], [290, 152], [250, 152]] }],
    ledges: [{ x: 60, y: 90, width: 20 }, { x: 150, y: 70, width: 24 }, { x: 230, y: 100, width: 16 }, { x: 130, y: 40, width: 14 }],
    roofs: [{ x: 160, y: 104, width: 14 }],
    streaks: [{ x: 132, y: 14, length: 90, width: 3 }, { x: 250, y: 40, length: 70, width: 3 }],
  });
  // After Six: the easy crack up the left side of the buttress.
  drawRouteLine(scene.far, [[104, 150], [103, 120], [105, 96], [104, 70], [106, 44], [105, 26]], 132);
  // Nutcracker: the thinner, steeper line on the right.
  drawRouteLine(scene.far, [[214, 150], [213, 118], [215, 92], [214, 64], [215, 40], [214, 22]], 133);
  drawTalus(scene.far, 20, 300, GROUND - 1, 134);

  const random = seededRandom(135);
  drawOak(scene.near, 76, 90, random); // oaks growing on the ledges
  drawOak(scene.near, 170, 70, random);
  for (const [x, height] of [[8, 90], [300, 84], [316, 70]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  drawGround(scene.near, GROUND, '#CC9966', '#996633', 136);
  drawPebbles(scene.near, GROUND, 14, 137);
  drawTufts(scene.near, GROUND, 30, 138);
}

export const background: BackgroundScript = {
  location: 'manure_pile',
  sky: '#CCFFFF',
  screens: [screen],
};
