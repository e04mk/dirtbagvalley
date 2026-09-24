// The end-of-run screens (full 320×240): a newspaper clipping (end_clipping) and a postcard home
// (end_postcard), each lying on a wooden table. The engine writes the headline and text into the
// empty areas listed in END_TEXT_AREAS (and, as character and line limits, in end-screens.json). The masthead is the paper name from src/data/endings.ts.
import { Layer } from './layer';
import { saveGfx, saveJson } from './output';
import { drawScript, scriptInkRows, CELL_WIDTH, CELL_HEIGHT } from './fonts';
import { seededRandom, randomInt } from './random';
import { endings } from '../../src/data/endings';

const WIDTH = 320;
const HEIGHT = 240;

type Box = [number, number, number, number]; // x, y, w, h in screen pixels

/** Where the engine may write text on each drawing. Written to end-screens.json. */
export const END_TEXT_AREAS: Record<string, Record<string, Box>> = {
  end_clipping: { headline: [40, 58, 240, 18], body: [40, 84, 150, 128], caption: [198, 160, 82, 18] },
  end_postcard: { headline: [28, 42, 140, 12], body: [28, 58, 140, 150], address: [186, 111, 104, 58] },
};

// Text lines are 9 px apart (8 px glyphs and 1 px between lines); the postcard address sits on its
// printed rules, 16 px apart.
const LINE_HEIGHT = 9;
const ADDRESS_LINE_HEIGHT = 16;

/**
 * The same boxes as text limits for the 6×8 font: how many characters fit on a line and how many
 * lines fit. Content's texts and qa's data test read these, so they always match the drawing.
 */
function textLimits(): Record<string, Record<string, { chars: number; lines: number; lineHeight: number }>> {
  const limits: ReturnType<typeof textLimits> = {};
  for (const [screen, areas] of Object.entries(END_TEXT_AREAS)) {
    limits[screen] = {};
    for (const [area, [, , width, height]] of Object.entries(areas)) {
      const lineHeight = area === 'address' ? ADDRESS_LINE_HEIGHT : LINE_HEIGHT;
      limits[screen][area] = {
        chars: Math.floor((width + 1) / CELL_WIDTH), // the last glyph needs no gap after it
        lines: Math.floor((height - CELL_HEIGHT) / lineHeight) + 1,
        lineHeight,
      };
    }
  }
  return limits;
}

function table(): Layer {
  const layer = new Layer(WIDTH, HEIGHT);
  layer.rect(0, 0, WIDTH, HEIGHT, '#996633');
  const random = seededRandom(111);
  for (let y = 0; y < HEIGHT; y += 12) {
    layer.rect(0, y, WIDTH, 1, '#663300'); // plank seams
    for (let i = 0; i < 40; i++) layer.rect(randomInt(random, WIDTH), y + 2 + randomInt(random, 9), 3 + randomInt(random, 8), 1, '#CC9966'); // grain
  }
  return layer;
}

/** Newsprint with torn top and bottom edges, a script masthead, rules, and a halftone photo of El Cap. */
function clipping(): Layer {
  const screen = table();
  const paper = new Layer(WIDTH, HEIGHT);
  const left = 30;
  const right = 290;
  const random = seededRandom(112);
  for (let x = left; x < right; x++) {
    const tornTop = 18 + randomInt(random, 3);
    const tornBottom = 222 - randomInt(random, 3);
    paper.rect(x, tornTop, 1, tornBottom - tornTop, '#EEEEEE');
  }
  paper.outline();
  screen.rect(left + 3, 24, right - left, 200, '#663300'); // a shadow on the table, drawn first
  screen.blit(paper, 0, 0);

  const name = endings.find((ending) => ending.paper)?.paper ?? 'Yosemite Sentinel';
  const ink = scriptInkRows(name);
  const measure = new Layer(400, 40);
  const { width } = drawScript(measure, name, 0, 0, '#000000', true);
  drawScript(screen, name, Math.round(160 - width / 2), 26 - ink.first, '#000000', true);
  screen.rect(left + 6, 50, right - left - 12, 1, '#000000'); // double rule under the masthead
  screen.rect(left + 6, 52, right - left - 12, 1, '#000000');
  screen.rect(left + 6, 80, right - left - 12, 1, '#000000'); // rule under the headline
  screen.rect(194, 84, 1, 128, '#000000'); // column rule

  // The photo: El Cap in a halftone of dots.
  const photo = new Layer(WIDTH, HEIGHT);
  photo.rect(198, 86, 82, 70, '#FFFFFF');
  photo.poly([[198, 156], [206, 110], [222, 90], [240, 88], [256, 100], [270, 156]], '#888888');
  photo.forEachFilled((x, y, value) => {
    const isRock = value !== photo.get(198, 86);
    if (isRock && (x + y) % 2 === 0) photo.px(x, y, '#DDDDDD');
    if (!isRock && (x % 3 === 0 && y % 3 === 0)) photo.px(x, y, '#BBBBBB');
  });
  photo.line(222, 90, 226, 155, '#000000'); // the Nose
  screen.blit(photo, 0, 0);
  screen.rect(197, 85, 84, 1, '#000000');
  screen.rect(197, 156, 84, 1, '#000000');
  screen.rect(197, 85, 1, 72, '#000000');
  screen.rect(280, 85, 1, 72, '#000000');
  return screen;
}

/** The back of a postcard: stamp, postmark, dividing line and address lines. */
function postcard(): Layer {
  const screen = table();
  const left = 18;
  const top = 32;
  const cardWidth = 284;
  const cardHeight = 184;
  screen.rect(left + 3, top + 3, cardWidth, cardHeight, '#663300'); // shadow
  screen.rect(left, top, cardWidth, cardHeight, '#000000');
  screen.rect(left + 1, top + 1, cardWidth - 2, cardHeight - 2, '#FFFFFF');
  screen.rect(176, top + 10, 1, cardHeight - 20, '#000000'); // the dividing line
  for (let i = 0; i < 4; i++) screen.rect(186, top + 88 + i * 16, 104, 1, '#888888'); // address lines

  // The stamp: a perforated edge, a red frame and a tiny Half Dome.
  const stampLeft = 256;
  const stampTop = top + 8;
  screen.rect(stampLeft, stampTop, 30, 34, '#CC0000');
  for (let i = 0; i < 30; i += 3) { screen.px(stampLeft + i, stampTop, '#FFFFFF'); screen.px(stampLeft + i, stampTop + 33, '#FFFFFF'); }
  for (let j = 0; j < 34; j += 3) { screen.px(stampLeft, stampTop + j, '#FFFFFF'); screen.px(stampLeft + 29, stampTop + j, '#FFFFFF'); }
  screen.rect(stampLeft + 3, stampTop + 3, 24, 28, '#CCFFFF');
  screen.poly([[stampLeft + 5, stampTop + 30], [stampLeft + 7, stampTop + 14], [stampLeft + 12, stampTop + 9], [stampLeft + 20, stampTop + 10], [stampLeft + 25, stampTop + 30]], '#BBBBBB');
  screen.rect(stampLeft + 5, stampTop + 14, 3, 16, '#888888');
  screen.rect(stampLeft + 3, stampTop + 26, 24, 5, '#339900');

  // The postmark: a ring and wavy cancellation lines over the stamp's edge.
  for (let t = 0; t < Math.PI * 2; t += 0.05) screen.px(Math.round(236 + Math.cos(t) * 12), Math.round(stampTop + 18 + Math.sin(t) * 12), '#333333');
  for (let line = 0; line < 4; line++) {
    for (let x = 200; x < 252; x++) screen.px(x, Math.round(stampTop + 8 + line * 6 + Math.sin(x * 0.3) * 1.5), '#333333');
  }
  return screen;
}

export function buildEndScreens(): void {
  saveGfx('end_clipping', [clipping()], { opaque: true });
  saveGfx('end_postcard', [postcard()], { opaque: true });
  // The boxes stay as [x, y, w, h] per screen (the engine reads those); `limits` adds chars and lines.
  saveJson('end-screens.json', { ...END_TEXT_AREAS, limits: textLimits() });
}
