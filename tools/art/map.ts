// The Valley map (map_valley, 320×176): a park-brochure style drawing of Yosemite Valley, west on
// the left. Granite walls along the north and south edges with small side-view pictures of the
// landmarks, the green floor with stippled trees, the Merced and Northside Drive. The engine puts the
// location markers and names on top (Location.mapX, mapY; names come from src/data).
// (5 Oct: 8 rows added at the top — the north wall band is extended further up into them instead
// of leaving a gap; everything else below it moves down 8 to match the taller canvas.)
import { Layer, type Point } from './layer';
import { saveGfx } from './output';
import { seededRandom, randomInt } from './random';

const WIDTH = 320;
const HEIGHT = 176;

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
  picture([[18, 66], [26, 52], [34, 30], [46, 20], [54, 22], [62, 38], [72, 66]], '#EEEEEE', (l) => {
    l.line(46, 21, 44, 65, '#000000');
    for (let i = 0; i < 18; i++) l.px(52 + (i % 5), 38 + Math.floor(i / 5) * 2 + (i % 2), '#888888');
  });
  // Yosemite Falls, above Camp 4: a cliff with the white ribbon down its face.
  picture([[106, 68], [110, 42], [122, 32], [140, 36], [148, 68]], '#DDDDDD', (l) => {
    l.rect(124, 33, 2, 34, '#FFFFFF');
    l.rect(125, 36, 1, 26, '#99CCFF');
  });
  // Royal Arches, behind the Village: a rounded wall with its curved bands.
  picture([[190, 70], [196, 50], [212, 42], [232, 46], [242, 70]], '#DDDDDD', (l) => {
    for (const radius of [8, 13]) for (let t = 0.4; t < 2.8; t += 0.05) l.px(Math.round(216 + Math.cos(t) * radius * 1.4), Math.round(68 - Math.sin(t) * radius * 1.4), '#000000');
  });
  // Half Dome at the east end: the sheer shaded face on the west, the rounded back to the east.
  picture([[266, 72], [268, 42], [274, 32], [288, 26], [300, 30], [310, 44], [316, 72]], '#EEEEEE', (l) => {
    l.forEachFilled((x, y) => { if (x < 274 && (x + y) % 2 === 0) l.px(x, y, '#BBBBBB'); });
    l.line(274, 33, 272, 71, '#000000');
  });
  // Sentinel Rock and Glacier Point on the south wall, standing up from their bases.
  picture([[140, 150], [146, 132], [150, 126], [154, 132], [158, 150]], '#DDDDDD', (l) => l.line(150, 127, 150, 149, '#888888'));
  picture([[216, 150], [220, 136], [236, 130], [252, 132], [258, 150]], '#DDDDDD', (l) => l.line(236, 131, 240, 149, '#888888'));
}

export function buildMap(): void {
  const map = new Layer(WIDTH, HEIGHT);
  map.rect(0, 0, WIDTH, HEIGHT, '#CCFF99'); // the valley floor (the cliffs cover the top and bottom)
  // The north wall's top edge (old -2) is extended to -10, into the 8 new rows, instead of
  // leaving a gap of plain green above the band.
  cliffBand(map, [[-2, 58], [40, 64], [90, 66], [150, 68], [200, 72], [250, 68], [322, 74]], -10, 101);
  cliffBand(map, [[-2, 126], [60, 122], [120, 120], [180, 126], [240, 122], [322, 120]], HEIGHT + 2, 102);
  // Meadows are lighter.
  map.ellipse(64, 102, 22, 8, '#CCFF66');
  map.ellipse(170, 108, 16, 6, '#CCFF66');
  forest(map, [[20, 88, 8], [96, 92, 7], [150, 88, 6], [228, 98, 9], [280, 92, 8], [110, 112, 6], [250, 112, 7], [128, 74, 5], [176, 78, 5], [300, 114, 6]], 103);
  // The Merced, winding west down the middle, with a black edge so it reads on the green.
  const river: Point[] = [[322, 104], [290, 108], [256, 102], [220, 110], [186, 114], [150, 106], [120, 112], [90, 108], [60, 114], [30, 106], [-2, 110]];
  thickPath(map, river.map(([x, y]) => [x, y - 1] as Point), 5, '#000000');
  thickPath(map, river, 3, '#3399FF');
  // Northside Drive: a dashed black road along the north side, past Camp 4 and the Village.
  const road: Point[] = [[-2, 84], [60, 86], [120, 84], [160, 86], [200, 90], [260, 88], [322, 92]];
  for (let i = 0; i + 1 < road.length; i++) {
    const [x0, y0] = road[i];
    const [x1, y1] = road[i + 1];
    for (let x = x0; x < x1; x++) {
      if (x % 6 < 4) map.px(x, Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)), '#000000');
    }
  }
  landmarks(map);
  // A double border, like a printed map: pinned to the canvas edges, so it still frames the
  // whole (now taller) page.
  map.rect(0, 0, WIDTH, 2, '#000000');
  map.rect(0, HEIGHT - 2, WIDTH, 2, '#000000');
  map.rect(0, 0, 2, HEIGHT, '#000000');
  map.rect(WIDTH - 2, 0, 2, HEIGHT, '#000000');
  map.rect(4, 4, WIDTH - 8, 1, '#000000');
  map.rect(4, HEIGHT - 5, WIDTH - 8, 1, '#000000');
  map.rect(4, 4, 1, HEIGHT - 8, '#000000');
  map.rect(WIDTH - 5, 4, 1, HEIGHT - 8, '#000000');
  // A compass arrow in the bottom-left corner.
  map.poly([[18, 158], [22, 146], [26, 158]], '#000000');
  map.rect(21, 158, 3, 3, '#000000');
  saveGfx('map_valley', [map], { opaque: true });
}
