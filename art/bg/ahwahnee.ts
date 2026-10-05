// The Ahwahnee, one screen: the grand hotel's stone piers and dark-stained timber front, and the
// Great Lounge with its tall windows topped by bands of coloured glass in geometric patterns, all
// under the Royal Arches, whose route (x 250, top y 12) climbs from the lawn right of the hotel. Positions are sent to content, who places the hotspots on them.
import type { BackgroundScript, Scene } from '../../tools/art/backgrounds';
import type { Layer } from '../../tools/art/layer';
import { drawRock, drawTalus, drawRouteLine } from '../../tools/art/scenery/granite';
import { drawPine } from '../../tools/art/scenery/trees';
import { drawGround, drawTufts, prop } from '../../tools/art/scenery/props';
import { stoneWall, boardWall, windowPane, door, signBoard } from '../../tools/art/scenery/buildings';
import { seededRandom } from '../../tools/art/random';

const GROUND = 158;
const TIMBER = '#663300';
const TIMBER_DARK = '#330000';

/** A Great Lounge window: very tall, many small panes, with a band of patterned coloured glass on top. */
function loungeWindow(layer: Layer, left: number, top: number, width: number, height: number): void {
  windowPane(layer, left, top + 6, width, height - 6, 3, 4);
  layer.rect(left, top, width, 7, '#000000');
  const glass = ['#CC0000', '#FFCC00', '#000000', '#FFCC00'];
  for (let x = 1; x < width - 1; x++) {
    for (let y = 1; y < 6; y++) {
      // Stepped diamonds, like the Ahwahnee's basket-weave motifs.
      const d = Math.abs(((x + 2) % 6) - 3) + Math.abs(y - 3);
      layer.px(left + x, top + y, glass[d % glass.length]);
    }
  }
}

function hotel(scene: Scene): void {
  // The main block: x 24-214, stone piers at the ends and between the bays, timber above.
  // (It stops at 214 so the Royal Arches route, x 250, climbs clear of it.)
  prop(scene.near, 24, 78, 191, 81, (part) => {
    part.poly([[0, 14], [20, 0], [170, 0], [190, 14]], TIMBER_DARK); // the low, wide roof
    for (let x = 4; x < 186; x += 4) part.rect(x, 14, 1, 2, TIMBER); // rafter tails under the eave
    boardWall(part, 6, 16, 178, 40, TIMBER, TIMBER_DARK, 5);
    stoneWall(part, 6, 56, 178, 24, 191); // the rubble-stone ground floor
    for (const x of [6, 82, 150, 172]) stoneWall(part, x, 16, 12, 64, 192 + x); // massive stone piers
  });
  // The Great Lounge: three tall windows across the middle bays (x 106-170).
  loungeWindow(scene.near, 110, 96, 16, 44);
  loungeWindow(scene.near, 131, 96, 16, 44);
  loungeWindow(scene.near, 152, 96, 16, 44);
  // Upper-floor guest windows in the timber.
  for (const x of [40, 60]) windowPane(scene.near, x, 100, 12, 14, 2, 2);
  // The entrance: a heavy door under a timber porte-cochere, a fancy sign.
  door(scene.near, 60, 136, 18, 22, TIMBER, true);
  prop(scene.near, 46, 126, 46, 33, (part) => {
    part.rect(1, 1, 44, 5, TIMBER_DARK);
    part.rect(2, 6, 4, 26, TIMBER);
    part.rect(40, 6, 4, 26, TIMBER);
  });
  signBoard(scene.near, 119, 82, 'THE AHWAHNEE', '#000000', '#FFCC00');
  // A doorman's brass luggage cart, just for class.
  prop(scene.near, 200, 144, 16, 15, (part) => {
    part.rect(1, 1, 14, 2, '#FFCC00');
    part.rect(2, 3, 1, 10, '#FFCC00');
    part.rect(13, 3, 1, 10, '#FFCC00');
    part.rect(1, 12, 14, 2, '#FFCC00');
    part.rect(4, 7, 8, 5, '#663399'); // a velvet suitcase
  });
}

function screen(scene: Scene): void {
  // The Royal Arches above, cropped by the top. Extended to -10 so the new rows add more arch
  // and sky-band, not a flat strip.
  drawRock(scene.far, [[-2, 160], [-2, -10], [322, -10], [322, 160]], {
    seed: 193,
    cracks: 14,
    arches: [
      { centreX: 160, centreY: 158, radiusX: 150, radiusY: 140, from: 0.3, to: 2.85, shadow: true },
      { centreX: 160, centreY: 158, radiusX: 128, radiusY: 118, from: 0.35, to: 2.8, shadow: true },
      { centreX: 160, centreY: 158, radiusX: 106, radiusY: 96, from: 0.4, to: 2.75, shadow: true },
    ],
    streaks: [{ x: 30, y: -8, length: 80, width: 4 }, { x: 280, y: -8, length: 70, width: 3 }],
  });
  // The Royal Arches route: up the chalked cracks beside the arches, right of the hotel.
  drawRouteLine(scene.far, [[250, 158], [249, 124], [251, 88], [250, 52], [251, 20]], 198);
  drawTalus(scene.far, 214, 320, GROUND - 1, 194);
  const random = seededRandom(195);
  for (const [x, height] of [[8, 100], [228, 70], [310, 110]] as [number, number][]) {
    drawPine(scene.near, x, GROUND, height, 12 + Math.floor(height / 9), random);
  }
  // A manicured lawn with a gravel drive.
  drawGround(scene.near, GROUND, '#99CC66', '#669933', 196);
  scene.near.rect(0, GROUND + 6, 320, 6, '#CCCC99');
  drawTufts(scene.near, GROUND, 20, 197);
  hotel(scene);
}

export const background: BackgroundScript = {
  location: 'ahwahnee',
  sky: '#CCFFFF',
  screens: [screen],
  // The Great Lounge's windows glow at night (the window blue remaps to warm light).
};
