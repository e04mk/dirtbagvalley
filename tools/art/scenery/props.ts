// Outlined props for backgrounds and the camp strip: ground, signs, bear boxes, tables, tents.
// Each prop is drawn as flat colours on its own layer, then outlined in black, like cut-out paper.
import { Layer, outlinedPart } from '../layer';
import { drawText, textWidth } from '../fonts';
import { seededRandom, randomInt } from '../random';

/** Draws on a fresh layer, outlines it, and pastes it at (left, top). */
export function prop(target: Layer, left: number, top: number, width: number, height: number, draw: (part: Layer) => void): void {
  target.blit(outlinedPart(width, height, draw), left, top);
}

/** The walking line: a dark and a light green edge, then dirt with specks down to the bottom. */
export function drawGround(target: Layer, groundY: number, dirt: string, speck: string, seed: number): void {
  target.rect(0, groundY, target.width, 1, '#339900');
  target.rect(0, groundY + 1, target.width, 1, '#66CC33');
  target.rect(0, groundY + 2, target.width, target.height - groundY - 2, dirt);
  const random = seededRandom(seed);
  const depth = target.height - groundY - 2;
  for (let i = 0; i < target.width * depth * 0.12; i++) {
    target.px(randomInt(random, target.width), groundY + 2 + randomInt(random, depth), speck);
  }
}

/** Grass tufts along the ground line so it is not a ruler-straight edge. */
export function drawTufts(target: Layer, groundY: number, count: number, seed: number): void {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = randomInt(random, target.width);
    target.px(x, groundY - 1, '#339900');
    if (random() < 0.5) target.px(x + 1, groundY - 2, '#669933');
  }
}

/** Small outlined stones and pine cones scattered in the dirt, so the path in front has some depth. */
export function drawPebbles(target: Layer, groundY: number, count: number, seed: number): void {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = randomInt(random, target.width - 6);
    const y = groundY + 4 + randomInt(random, target.height - groundY - 7);
    const width = 2 + randomInt(random, 3);
    const cone = random() < 0.3;
    prop(target, x, y, width + 2, 3, (part) => part.rect(1, 1, width, 1, cone ? '#663300' : '#BBBBBB'));
  }
}

/** Vertical board siding: a base colour with darker seams every 3 px. */
export function planks(layer: Layer, left: number, top: number, width: number, height: number, colour: string, seam: string): void {
  layer.rect(left, top, width, height, colour);
  for (let x = left + 2; x < left + width; x += 3) layer.rect(x, top, 1, height, seam);
}

/** A brown wooden sign on two posts with white hand-lettered capitals, one line per entry. */
export function woodenSign(target: Layer, centreX: number, groundY: number, lines: string[], postHeight: number): void {
  const width = Math.max(...lines.map(textWidth)) + 8;
  const height = lines.length * 9 + 4;
  const top = groundY - postHeight - height;
  const left = Math.round(centreX - width / 2);
  prop(target, left - 1, top - 1, width + 2, height + postHeight + 2, (part) => {
    part.rect(1, 1, width, height, '#663300');
    part.rect(5, height + 1, 2, postHeight, '#663300');
    part.rect(width - 6, height + 1, 2, postHeight, '#663300');
  });
  lines.forEach((line, row) => {
    drawText(target, line, Math.round(centreX - textWidth(line) / 2), top + 3 + row * 9, '#FFFFFF');
  });
}

/** The Camp 4 bulletin board: a roofed cork board with paper notes pinned on it. */
export function bulletinBoard(target: Layer, left: number, groundY: number): void {
  const top = groundY - 30;
  prop(target, left, top, 33, 31, (part) => {
    part.rect(1, 0, 31, 3, '#663300'); // little roof
    part.rect(2, 3, 29, 19, '#996633');
    part.rect(4, 5, 25, 15, '#CC9966');
    part.rect(15, 22, 3, 8, '#663300');
  });
  const notes: [number, number, number, number][] = [[6, 6, 7, 6], [15, 6, 6, 8], [23, 7, 5, 5], [7, 14, 9, 5], [18, 15, 8, 5]];
  const random = seededRandom(left);
  for (const [x, y, w, h] of notes) {
    target.rect(left + x, top + y, w, h, '#FFFFCC');
    for (let j = 1; j < h - 1; j += 2) target.rect(left + x + 1, top + y + j, Math.max(1, w - 2 - randomInt(random, 3)), 1, '#555555');
  }
  target.px(left + 17, top + 7, '#CC0000'); // a red pushpin on the partner note
}

/** A steel bear box with a lighter lid and a latch. */
export function bearBox(target: Layer, left: number, groundY: number, width: number, label: boolean): void {
  prop(target, left, groundY - 17, width, 18, (part) => {
    part.rect(1, 1, width - 2, 16, '#888888');
    part.rect(1, 1, width - 2, 3, '#BBBBBB');
    part.rect(Math.floor(width / 2) - 2, 6, 5, 2, '#555555');
  });
  target.rect(left + 2, groundY - 12, width - 4, 1, '#999999'); // a lip under the lid
  if (label) drawText(target, 'BEAR', left + Math.round((width - 23) / 2), groundY - 9, '#FFFFFF');
}

/** A picnic table in side view with its bench. */
export function picnicTable(target: Layer, left: number, groundY: number): void {
  prop(target, left, groundY - 13, 38, 14, (part) => {
    part.rect(1, 1, 36, 3, '#996633');
    part.rect(4, 4, 2, 9, '#663300');
    part.rect(32, 4, 2, 9, '#663300');
    part.rect(0, 7, 38, 2, '#996633');
  });
}

/**
 * A slackline strung between two trees, knee-to-hip height: 1-inch flat webbing sagging in a
 * shallow parabola, tied off at both trunks with a bright loop of tree-protection padding.
 */
export function slackline(target: Layer, x0: number, x1: number, tieY: number, sag: number, colour: string, padColour: string): void {
  const width = x1 - x0;
  prop(target, x0, tieY - 1, width + 1, sag + 3, (part) => {
    for (let x = 0; x <= width; x++) {
      const t = x / width;
      const y = 1 + Math.round(sag * 4 * t * (1 - t)); // 0 at both ends, deepest in the middle
      part.px(x, y, colour);
      part.px(x, y + 1, colour); // 2 px tall, so it reads as webbing rather than a thread
    }
  });
  // The padding wrapped round each trunk where the webbing is tied off.
  prop(target, x0 - 1, tieY - 2, 3, 5, (part) => part.rect(0, 0, 3, 5, padColour));
  prop(target, x1 - 1, tieY - 2, 3, 5, (part) => part.rect(0, 0, 3, 5, padColour));
}

/** A ring of fire-ring stones with a charred log in the middle (the flames are a separate sprite). */
export function fireRing(target: Layer, centreX: number, groundY: number): void {
  for (let i = 0; i < 7; i++) target.rect(centreX - 11 + i * 3, groundY - 2 + (i % 2), 3, 2, '#555555');
  prop(target, centreX - 8, groundY - 4, 17, 4, (part) => part.rect(1, 1, 15, 2, '#663300'));
}

/** A dome tent, seen from the side, with a dark door triangle. */
export function domeTent(target: Layer, left: number, groundY: number, colour: string, shade: string): void {
  prop(target, left, groundY - 21, 34, 22, (part) => {
    part.ellipse(16, 12, 15, 11, colour);
    part.rect(1, 12, 31, 9, colour);
    for (let y = 0; y < 21; y++) if (part.isSet(16, y)) part.px(16, y, shade); // the pole seam
    part.poly([[12, 21], [16, 11], [20, 21]], shade);
    part.line(4, 11, 16, 1, '#FFFFFF');
  });
}

/** A lone granite boulder with speckle, a crack or two and chalked holds. */
export function boulder(target: Layer, left: number, top: number, shape: [number, number][], seed: number, cracks: [number, number, number, number][], chalk: [number, number][]): void {
  const random = seededRandom(seed);
  let width = 0;
  let height = 0;
  for (const [x, y] of shape) { width = Math.max(width, x + 2); height = Math.max(height, y + 2); }
  prop(target, left, top, width, height, (part) => {
    part.poly(shape, '#DDDDDD');
    for (let i = 0; i < (width * height) / 5; i++) {
      const x = randomInt(random, width);
      const y = randomInt(random, height);
      if (part.isSet(x, y)) part.px(x, y, random() < 0.7 ? '#BBBBBB' : '#EEEEEE');
    }
    // The shaded right-hand side, as a checker dither.
    part.forEachFilled((x, y) => { if (x > width * 0.62 && (x + y) % 2 === 0) part.px(x, y, '#BBBBBB'); });
    for (const [x0, y0, x1, y1] of cracks) part.line(x0, y0, x1, y1, '#000000');
    for (const [x, y] of chalk) part.px(x, y, '#FFFFFF');
  });
}
