// Big-wall topos (`topo_<wallId>`, TASK 3.10, contracts M3): one 120×156 granite panel per wall,
// shown in the topo box of WallScene (world x 10-130, the info panel takes the rest). WallScene
// draws the route line, pitch ticks, crux marks, bivy ledges, climber and haul bag itself, so
// these panels are just the rock each wall climbs: character and famous features, not exact pitch
// positions (those come from src/data/walls.ts at runtime and don't line up with a fixed drawing).
import type { Point } from './layer';
import { Layer } from './layer';
import { drawRock, type RockOptions } from './scenery/granite';
import { saveGfx } from './output';

const WIDTH = 120;
const HEIGHT = 156;
const SKY = '#CCFFFF';

function panel(id: string, shape: Point[], options: RockOptions): void {
  const layer = new Layer(WIDTH, HEIGHT);
  layer.rect(0, 0, WIDTH, HEIGHT, SKY); // fills every pixel so the panel is opaque, sky showing past the rock's silhouette
  drawRock(layer, shape, options);
  saveGfx(id, [layer], { opaque: true });
}

export function buildWallTopos(): void {
  // Washington Column: a golden corner pillar, cropped by the top. Kor Roof low, Dinner Ledge
  // (the wide bivy) mid-height.
  panel('topo_column', [[14, 158], [18, 70], [26, 20], [36, 4], [84, 4], [94, 20], [102, 70], [106, 158]], {
    seed: 301,
    cracks: 14,
    shade: [{ shape: [[14, 158], [18, 70], [26, 20], [36, 4], [60, 4], [56, 158]], solid: true }],
    lit: [[[70, 4], [84, 4], [94, 20], [102, 70], [106, 158], [76, 158]]],
    roofs: [{ x: 30, y: 128, width: 26 }],
    ledges: [{ x: 24, y: 86, width: 34 }],
    streaks: [{ x: 70, y: 4, length: 90, width: 3 }],
    longCracks: [{ x: 58, y: 4, length: 150 }],
  });

  // Half Dome: the sheer NW face in shade on the left, the visor overhanging near the top, and
  // Thank God Ledge as a near-full-width traverse.
  panel('topo_half_dome', [[8, 158], [12, 60], [18, 24], [30, 8], [70, 2], [100, 10], [112, 50], [118, 158]], {
    seed: 302,
    cracks: 10,
    shade: [{ shape: [[8, 158], [12, 60], [18, 24], [30, 8], [62, 4], [58, 158]], solid: true }],
    lit: [[[70, 3], [100, 10], [112, 50], [118, 158], [80, 158]]],
    roofs: [{ x: 20, y: 22, width: 78 }],
    ledges: [{ x: 10, y: 38, width: 100 }],
    streaks: [{ x: 40, y: 8, length: 130, width: 4 }],
  });

  // The Nose: El Cap's prow bulging up the middle, the Great Roof a wide ceiling above halfway,
  // Camp IV (El Cap Tower) as the bivy, Changing Corners a long crack up near the top.
  panel('topo_nose', [[4, 158], [8, 70], [24, 30], [46, 10], [60, 2], [74, 10], [96, 30], [112, 70], [116, 158]], {
    seed: 303,
    cracks: 18,
    shade: [{ shape: [[4, 158], [8, 70], [24, 30], [46, 10], [60, 2], [56, 158]], solid: true }],
    lit: [[[60, 2], [74, 10], [96, 30], [112, 70], [116, 158], [64, 158]]],
    roofs: [{ x: 18, y: 62, width: 86 }],
    ledges: [{ x: 40, y: 110, width: 30 }],
    streaks: [{ x: 30, y: 10, length: 60, width: 3 }, { x: 84, y: 10, length: 60, width: 3 }],
    longCracks: [{ x: 60, y: 2, length: 100 }],
  });

  // Zodiac: steep and overhanging (a wide roof lipping the whole top), the black streaked
  // diorite of the Cyrillic Corner, and a string of small hanging bivies.
  panel('topo_zodiac', [[14, 158], [16, 50], [22, 14], [98, 14], [104, 50], [106, 158]], {
    seed: 304,
    cracks: 8,
    shade: [{ shape: [[14, 158], [16, 50], [22, 14], [60, 14], [56, 158]], solid: true }],
    lit: [[[60, 14], [98, 14], [104, 50], [106, 158], [66, 158]]],
    roofs: [{ x: 18, y: 24, width: 84 }],
    ledges: [{ x: 30, y: 66, width: 12 }, { x: 70, y: 102, width: 12 }, { x: 40, y: 138, width: 12 }],
    diorite: [{ x: 40, y: 60, radiusX: 14, radiusY: 30 }, { x: 80, y: 90, radiusX: 10, radiusY: 24 }],
    longCracks: [{ x: 55, y: 14, length: 140 }],
  });

  // Sea of Dreams: blank and serious. Sparse features, thin seams the whole way (heads and
  // beaks, not solid gear), and only just-wide-enough hanging bivies.
  panel('topo_sea', [[20, 158], [22, 40], [26, 12], [94, 12], [98, 40], [100, 158]], {
    seed: 305,
    cracks: 4,
    shade: [{ shape: [[20, 158], [22, 40], [26, 12], [60, 12], [56, 158]], solid: true }],
    lit: [[[60, 12], [94, 12], [98, 40], [100, 158], [66, 158]]],
    roofs: [{ x: 26, y: 18, width: 68 }],
    ledges: [{ x: 34, y: 70, width: 10 }, { x: 60, y: 118, width: 10 }],
    longCracks: [{ x: 34, y: 12, length: 140 }, { x: 70, y: 12, length: 140 }, { x: 50, y: 40, length: 100 }],
  });
}
