// Chase backgrounds for particular threats, made like chase_far/chase_near (seamless horizontal
// tiles, day and night): Camp 4 for the rangers' dawn sweeps (tents and bear boxes, guylines and fire
// rings to jump) and El Cap Meadow for the coyotes at night (El Cap, meadow grass, fence rails to jump).
import { Layer } from './layer';
import { makeNight } from './backgrounds';
import { saveGfx } from './output';
import { tile, WIDTH, HEIGHT, GROUND, SKY } from './chase';
import { drawRock, drawTalus } from './scenery/granite';
import { drawPine } from './scenery/trees';
import { drawGround, drawTufts, drawPebbles, prop, domeTent, bearBox } from './scenery/props';
import { seededRandom, randomInt } from './random';

function withSky(layer: Layer): Layer {
  const image = new Layer(WIDTH, HEIGHT);
  image.rect(0, 0, WIDTH, HEIGHT, SKY);
  image.blit(layer, 0, 0);
  return image;
}

function camp4Far(): Layer {
  return withSky(tile((layer) => {
    drawRock(layer, [[-4, 160], [-4, 38], [0, 38], [60, 24], [120, 32], [180, 18], [250, 28], [320, 38], [324, 38], [324, 160]], {
      seed: 231, cracks: 24,
      shade: [{ shape: [[100, 28], [140, 28], [150, 160], [110, 160]] }],
      streaks: [{ x: 40, y: 38, length: 90, width: 4 }, { x: 200, y: 28, length: 100, width: 5 }],
      roofs: [{ x: 60, y: 68, width: 12 }, { x: 230, y: 88, width: 12 }],
      ledges: [{ x: 160, y: 58, width: 14 }],
    });
  }, (layer, offset) => drawTalus(layer, offset, offset + WIDTH, GROUND - 1, 232)));
}

function camp4Near(): Layer {
  return tile((layer) => {
    drawGround(layer, GROUND, '#CC9966', '#996633', 233);
    drawPebbles(layer, GROUND, 12, 234);
    drawTufts(layer, GROUND, 30, 235);
  }, (layer, offset) => {
    const random = seededRandom(236);
    for (const [x, height] of [[30, 90], [140, 76], [260, 100]]) drawPine(layer, x + offset, GROUND, height, 12 + Math.floor(height / 9), random);
    domeTent(layer, 60 + offset, GROUND, '#CC6633', '#993300');
    domeTent(layer, 190 + offset, GROUND, '#3366CC', '#003399');
    bearBox(layer, 100 + offset, GROUND, 27, false);
    bearBox(layer, 290 + offset, GROUND, 27, false);
  });
}

function meadowFar(): Layer {
  return withSky(tile((layer) => {
    // El Cap across the meadow: big, grey, its prow a dark edge, seen from further off.
    drawRock(layer, [[-4, 160], [-4, 48], [0, 48], [80, 16], [150, 12], [200, 38], [260, 68], [320, 48], [324, 48], [324, 160]], {
      seed: 237, cracks: 16,
      lit: [[[-4, 48], [0, 48], [80, 16], [120, 14], [124, 160], [-4, 160]]],
      shade: [{ shape: [[120, 14], [150, 12], [200, 38], [260, 68], [320, 48], [324, 160], [124, 160]], solid: true }],
      lines: [[[120, 14], [122, 68], [124, 160]]],
      streaks: [{ x: 60, y: 38, length: 90, width: 4 }],
    });
  }, (layer, offset) => drawTalus(layer, offset, offset + WIDTH, GROUND - 1, 238)));
}

function meadowNear(): Layer {
  return tile((layer) => {
    drawGround(layer, GROUND, '#99CC66', '#669933', 239);
    const random = seededRandom(240);
    for (let i = 0; i < 200; i++) {
      const x = randomInt(random, WIDTH);
      const height = 1 + randomInt(random, 4);
      for (let j = 1; j <= height; j++) layer.px(x, GROUND - j + 1, j === height ? '#669933' : '#339900');
    }
  }, (layer, offset) => {
    const random = seededRandom(241);
    for (const [x, height] of [[80, 70], [236, 90]]) drawPine(layer, x + offset, GROUND, height, 12 + Math.floor(height / 9), random);
  });
}

/** A tent's guyline: a stake in the ground and a taut line up to the left, 20×9. */
function guyline(): Layer {
  const layer = new Layer(20, 9);
  layer.line(0, 0, 17, 7, '#FFFFFF');
  layer.line(1, 0, 18, 7, '#999999');
  prop(layer, 16, 4, 4, 5, (part) => part.rect(1, 1, 2, 3, '#CCCCCC'));
  return layer;
}

/** A campfire ring of stones, 22×5: low, but you trip on it if you don't jump. */
function fireRing(): Layer {
  const layer = new Layer(22, 5);
  for (let i = 0; i < 5; i++) prop(layer, i * 4, i % 2, 6, 5 - (i % 2), (part) => part.rect(1, 1, 4, 3 - (i % 2), '#888888'));
  return layer;
}

/** A split-rail fence section, 24×13: the meadow fence the coyote slips under and you jump. */
function fenceRail(): Layer {
  const layer = new Layer(24, 13);
  prop(layer, 0, 0, 24, 13, (part) => {
    part.rect(1, 1, 3, 11, '#996633');
    part.rect(20, 1, 3, 11, '#996633');
    part.rect(1, 3, 22, 2, '#CC9966');
    part.rect(1, 7, 22, 2, '#CC9966');
  });
  return layer;
}

export function buildChaseThemes(): void {
  const themes: [string, Layer, Layer][] = [['camp4', camp4Far(), camp4Near()], ['meadow', meadowFar(), meadowNear()]];
  themes.forEach(([name, far, near], index) => {
    saveGfx(`chase_${name}_far`, [far], { opaque: true });
    saveGfx(`chase_${name}_far_night`, [makeNight(far, 250 + index, [], SKY)], { opaque: true });
    saveGfx(`chase_${name}_near`, [near]);
    saveGfx(`chase_${name}_near_night`, [makeNight(near, 260 + index, [], SKY)]);
  });
  saveGfx('chase_guyline', [guyline()]);
  saveGfx('chase_firering', [fireRing()]);
  saveGfx('chase_fence', [fenceRail()]);
}
