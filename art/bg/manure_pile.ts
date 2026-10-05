// The Manure Pile Buttress, one screen: a broken, sunny buttress with oaks on its ledges, and two
// chalked routes, nearly straight up from the ground: After Six (x 104, top y 26) and Nutcracker
// (x 214, top y 22).
// The crag data's route.x and route.topY match these lines.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import { drawRock, drawRidge, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine, drawOak } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, drawPebbles } from '../../tools/art/scenery/props';
import { seededRandom } from '../../tools/art/random';

const GROUND = 158;

function screen(scene: Scene): void {
  drawRidge(scene.far, [[-2, 160], [-2, 58], [40, 44], [80, 52], [80, 160]], '#CCCCFF', '#9999CC', 19);
  drawRidge(scene.far, [[250, 160], [270, 48], [322, 38], [322, 160]], '#CCCCFF', '#9999CC', 20);
  // The buttress: a lumpy, stepped lower-angle face, lit from the left.
  drawRock(scene.far, [[20, 160], [34, 108], [56, 68], [80, 38], [110, 24], [160, 18], [210, 22], [248, 38], [270, 78], [290, 160]], {
    seed: 131,
    cracks: 14,
    lit: [[[20, 160], [34, 108], [56, 68], [80, 38], [110, 24], [150, 20], [140, 160]]],
    shade: [{ shape: [[240, 34], [270, 78], [290, 160], [250, 160]] }],
    ledges: [{ x: 60, y: 98, width: 20 }, { x: 150, y: 78, width: 24 }, { x: 230, y: 108, width: 16 }, { x: 130, y: 48, width: 14 }],
    roofs: [{ x: 160, y: 112, width: 14 }],
    streaks: [{ x: 132, y: 22, length: 90, width: 3 }, { x: 250, y: 48, length: 70, width: 3 }],
  });
  // After Six: the easy crack up the left side of the buttress.
  drawRouteLine(scene.far, [[104, 158], [103, 128], [105, 104], [104, 78], [106, 52], [105, 34]], 132);
  // Nutcracker: the thinner, steeper line on the right.
  drawRouteLine(scene.far, [[214, 158], [213, 126], [215, 100], [214, 72], [215, 48], [214, 30]], 133);
  drawTalus(scene.far, 20, 300, GROUND - 1, 134);

  const random = seededRandom(135);
  drawOak(scene.near, 76, 98, random); // oaks growing on the ledges
  drawOak(scene.near, 170, 78, random);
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
