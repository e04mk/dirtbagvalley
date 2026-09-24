// The Valley map (map_valley, 320×168): a park-brochure style drawing of Yosemite Valley, west on
// the left. Granite walls along the north and south edges with small side-view pictures of the
// landmarks, the green floor with stippled trees, the Merced and Northside Drive. The engine puts the
// location markers and names on top (Location.mapX, mapY; names come from src/data).
import { Layer, type Point } from './layer';
import { saveGfx } from './output';
import { seededRandom, randomInt } from './random';

const WIDTH = 320;
const HEIGHT = 168;

/** A band of cliff seen from above: grey fill, hatching toward the valley, black edge. */
function cliffBand(map: Layer, edge: Point[], closeY: number, seed: number): void {
  const band = new Layer(WIDTH, HEIGHT);
  band.poly([...edge, [WIDTH + 2, closeY], [-2, closeY]], '#DDDDDD');
  const random = seededRandom(seed);
  band.forEachFilled((x, y) => {
    if (random() < 0.12) band.px(x, y, random() < 0.5 ? '#BBBBBB' : '#EEEEEE');
    if (x % 5 === 0 && random() < 0.5) band.px(x, y, '#BBBBBB'); // the vertical grain of the walls
  });
  band.outline();
  map.blit(band, 0, 0);
}

/** Clumps of stippled trees on the valley floor. */
function forest(map: Layer, clumps: [number, number, number][], seed: number): void {
  const random = seededRandom(seed);
  const greens = ['#339900', '#336600', '#669933'];
  for (const [centreX, centreY, radius] of clumps) {
    for (let i = 0; i < radius * radius * 2; i++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * radius;
      map.px(Math.round(centreX + Math.cos(angle) * distance * 1.6), Math.round(centreY + Math.sin(angle) * distance), greens[randomInt(random, 3)]);
    }
  }
}

/** A wide line drawn as overlapping squares, for the river. */
function thickPath(map: Layer, points: Point[], width: number, colour: string): void {
  for (let i = 0; i + 1 < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) map.rect(Math.round(x0 + ((x1 - x0) * s) / steps), Math.round(y0 + ((y1 - y0) * s) / steps), width, width, colour);
  }
}

/** The landmarks, as tiny outlined side views standing on the cliff bands. */
function landmarks(map: Layer): void {
  const picture = (points: Point[], fill: string, detail?: (layer: Layer) => void) => {
    const layer = new Layer(WIDTH, HEIGHT);
    layer.poly(points, fill);
    layer.outline();
    detail?.(layer);
    map.blit(layer, 0, 0);
  };
  // El Capitan: the big prow on the west end of the north wall, with the dark North America Wall.
  picture([[18, 58], [26, 44], [34, 22], [46, 12], [54, 14], [62, 30], [72, 58]], '#EEEEEE', (l) => {
    l.line(46, 13, 44, 57, '#000000');
    for (let i = 0; i < 18; i++) l.px(52 + (i % 5), 30 + Math.floor(i / 5) * 2 + (i % 2), '#888888');
  });
  // Yosemite Falls, above Camp 4: a cliff with the white ribbon down its face.
  picture([[106, 60], [110, 34], [122, 24], [140, 28], [148, 60]], '#DDDDDD', (l) => {
    l.rect(124, 25, 2, 34, '#FFFFFF');
    l.rect(125, 28, 1, 26, '#99CCFF');
  });
  // Royal Arches, behind the Village: a rounded wall with its curved bands.
  picture([[190, 62], [196, 42], [212, 34], [232, 38], [242, 62]], '#DDDDDD', (l) => {
    for (const radius of [8, 13]) for (let t = 0.4; t < 2.8; t += 0.05) l.px(Math.round(216 + Math.cos(t) * radius * 1.4), Math.round(60 - Math.sin(t) * radius * 1.4), '#000000');
  });
  // Half Dome at the east end: the sheer shaded face on the west, the rounded back to the east.
  picture([[266, 64], [268, 34], [274, 24], [288, 18], [300, 22], [310, 36], [316, 64]], '#EEEEEE', (l) => {
    l.forEachFilled((x, y) => { if (x < 274 && (x + y) % 2 === 0) l.px(x, y, '#BBBBBB'); });
    l.line(274, 25, 272, 63, '#000000');
  });
  // Sentinel Rock and Glacier Point on the south wall, standing up from their bases.
  picture([[140, 142], [146, 124], [150, 118], [154, 124], [158, 142]], '#DDDDDD', (l) => l.line(150, 119, 150, 141, '#888888'));
  picture([[216, 142], [220, 128], [236, 122], [252, 124], [258, 142]], '#DDDDDD', (l) => l.line(236, 123, 240, 141, '#888888'));
}

export function buildMap(): void {
  const map = new Layer(WIDTH, HEIGHT);
  map.rect(0, 0, WIDTH, HEIGHT, '#CCFF99'); // the valley floor (the cliffs cover the top and bottom)
  cliffBand(map, [[-2, 50], [40, 56], [90, 58], [150, 60], [200, 64], [250, 60], [322, 66]], -2, 101);
  cliffBand(map, [[-2, 118], [60, 114], [120, 112], [180, 118], [240, 114], [322, 112]], HEIGHT + 2, 102);
  // Meadows are lighter.
  map.ellipse(64, 94, 22, 8, '#CCFF66');
  map.ellipse(170, 100, 16, 6, '#CCFF66');
  forest(map, [[20, 80, 8], [96, 84, 7], [150, 80, 6], [228, 90, 9], [280, 84, 8], [110, 104, 6], [250, 104, 7], [128, 66, 5], [176, 70, 5], [300, 106, 6]], 103);
  // The Merced, winding west down the middle, with a black edge so it reads on the green.
  const river: Point[] = [[322, 96], [290, 100], [256, 94], [220, 102], [186, 106], [150, 98], [120, 104], [90, 100], [60, 106], [30, 98], [-2, 102]];
  thickPath(map, river.map(([x, y]) => [x, y - 1] as Point), 5, '#000000');
  thickPath(map, river, 3, '#3399FF');
  // Northside Drive: a dashed black road along the north side, past Camp 4 and the Village.
  const road: Point[] = [[-2, 76], [60, 78], [120, 76], [160, 78], [200, 82], [260, 80], [322, 84]];
  for (let i = 0; i + 1 < road.length; i++) {
    const [x0, y0] = road[i];
    const [x1, y1] = road[i + 1];
    for (let x = x0; x < x1; x++) {
      if (x % 6 < 4) map.px(x, Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)), '#000000');
    }
  }
  landmarks(map);
  // A double border, like a printed map.
  map.rect(0, 0, WIDTH, 2, '#000000');
  map.rect(0, HEIGHT - 2, WIDTH, 2, '#000000');
  map.rect(0, 0, 2, HEIGHT, '#000000');
  map.rect(WIDTH - 2, 0, 2, HEIGHT, '#000000');
  map.rect(4, 4, WIDTH - 8, 1, '#000000');
  map.rect(4, HEIGHT - 5, WIDTH - 8, 1, '#000000');
  map.rect(4, 4, 1, HEIGHT - 8, '#000000');
  map.rect(WIDTH - 5, 4, 1, HEIGHT - 8, '#000000');
  // A compass arrow in the bottom-left corner.
  map.poly([[18, 150], [22, 138], [26, 150]], '#000000');
  map.rect(21, 150, 3, 3, '#000000');
  saveGfx('map_valley', [map], { opaque: true });
}
