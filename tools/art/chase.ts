// The chase scene's art: two horizontally tiling 320×168 layers for parallax scrolling
// (chase_far: sky, ridge and granite; chase_near: pines and the ground, transparent above),
// each with a night version, plus obstacles to jump over (chase_log, chase_rock).
import { Layer } from './layer';
import { makeNight } from './backgrounds';
import { saveGfx } from './output';
import { drawRock, drawRidge, drawTalus } from './scenery/granite';
import { drawPine } from './scenery/trees';
import { drawGround, drawTufts, drawPebbles, prop } from './scenery/props';
import { seededRandom } from './random';

export const WIDTH = 320;
export const HEIGHT = 176;
export const GROUND = 158;
export const SKY = '#CCFFFF';

/**
 * Makes a tile that loops seamlessly. `once` draws shapes that span the whole tile and have the
 * same height at both edges (walls, ridges, ground). `repeated` draws small things (trees, boulders)
 * three times side by side, so anything crossing an edge comes back in on the other side.
 */
export function tile(once: (layer: Layer) => void, repeated: (layer: Layer, offsetX: number) => void): Layer {
  const wide = new Layer(WIDTH * 3, HEIGHT);
  const middle = new Layer(WIDTH, HEIGHT);
  once(middle);
  for (const offset of [0, WIDTH, WIDTH * 2]) repeated(wide, offset);
  middle.blit(cropMiddle(wide), 0, 0);
  return middle;
}

function cropMiddle(wide: Layer): Layer {
  const middle = new Layer(WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const value = wide.get(x + WIDTH, y);
      if (value >= 0) middle.px(x, y, value);
    }
  }
  return middle;
}

function farLayer(): Layer {
  const far = tile((layer) => {
    // Both outlines run 4 px past the tile edges, at the same height on each side, so they join up.
    drawRidge(layer, [[-4, 160], [-4, 68], [0, 68], [40, 52], [90, 78], [150, 44], [210, 66], [280, 48], [320, 68], [324, 68], [324, 160]], '#CCCCFF', '#9999CC', 91);
    drawRock(layer, [[-4, 160], [-4, 104], [0, 104], [40, 88], [100, 100], [150, 78], [200, 92], [260, 84], [320, 104], [324, 104], [324, 160]], {
      seed: 92, cracks: 16,
      shade: [{ shape: [[140, 78], [170, 78], [190, 160], [150, 160]] }],
      streaks: [{ x: 60, y: 94, length: 50, width: 3 }, { x: 230, y: 88, length: 60, width: 4 }],
      ledges: [{ x: 100, y: 112, width: 12 }],
    });
  }, (layer, offset) => drawTalus(layer, offset, offset + WIDTH, GROUND - 1, 93));
  const image = new Layer(WIDTH, HEIGHT);
  image.rect(0, 0, WIDTH, HEIGHT, SKY);
  image.blit(far, 0, 0);
  return image;
}

function nearLayer(): Layer {
  return tile((layer) => {
    drawGround(layer, GROUND, '#CC9966', '#996633', 95);
    drawPebbles(layer, GROUND, 12, 96);
    drawTufts(layer, GROUND, 40, 97);
  }, (layer, offset) => {
    const random = seededRandom(94); // the same trees in every copy, so the edges match
    for (const [x, height] of [[20, 110], [70, 84], [130, 120], [196, 96], [250, 130], [300, 90]]) {
      drawPine(layer, x + offset, GROUND, height, 12 + Math.floor(height / 9), random);
    }
  });
}

/** A fallen log to jump over: 24×10, with its sawn end showing rings. */
function log(): Layer {
  const layer = new Layer(26, 11);
  prop(layer, 0, 0, 26, 11, (part) => {
    part.rect(1, 2, 20, 8, '#996633');
    part.ellipse(21, 5, 3, 4, '#CC9966');
  });
  layer.rect(3, 4, 14, 1, '#663300'); // bark lines
  layer.rect(5, 7, 12, 1, '#663300');
  layer.px(21, 5, '#996633'); // the rings
  layer.px(21, 3, '#996633');
  layer.px(21, 7, '#996633');
  return layer;
}

/** A granite boulder to jump over: 18×12. */
function rock(): Layer {
  const layer = new Layer(18, 12);
  prop(layer, 0, 0, 18, 12, (part) => {
    part.ellipse(9, 7, 7, 5, '#BBBBBB');
    part.rect(2, 7, 14, 4, '#BBBBBB');
  });
  layer.px(6, 4, '#EEEEEE');
  layer.px(7, 4, '#EEEEEE');
  layer.px(12, 8, '#888888');
  layer.line(9, 3, 11, 8, '#000000'); // a crack
  return layer;
}

export function buildChase(): void {
  const far = farLayer();
  const near = nearLayer();
  saveGfx('chase_far', [far], { opaque: true });
  saveGfx('chase_far_night', [makeNight(far, 98, [], SKY)], { opaque: true });
  saveGfx('chase_near', [near]);
  saveGfx('chase_near_night', [makeNight(near, 99, [], SKY)]);
  saveGfx('chase_log', [log()]);
  saveGfx('chase_rock', [rock()]);
}
