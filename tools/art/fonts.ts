// The two lettering styles: the fixed 6×8 pixel font (status bar, dialogue, in-world signs)
// and the pixel script used on location name signs. Both are read from glyph files in art/fonts/.
import { readFileSync } from 'node:fs';
import { Layer, type Ink } from './layer';
import { saveGfx, saveJson } from './output';

export type Glyph = string[]; // rows of '#' (ink) and '.' (empty)

type GlyphFile = { glyphs: Map<string, Glyph>; settings: Record<string, string> };

function readGlyphFile(path: string): GlyphFile {
  const glyphs = new Map<string, Glyph>();
  const settings: Record<string, string> = {};
  let current: Glyph | null = null;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (line.startsWith('glyph ')) {
      const name = line.slice(6);
      current = [];
      glyphs.set(name === 'space' ? ' ' : name, current);
    } else if (current && /^[#.]+$/.test(line)) {
      current.push(line);
    } else if (line.trim() !== '' && !line.startsWith('#')) {
      const [key, value] = line.split(/\s+/);
      settings[key] = value;
      current = null;
    }
  }
  return { glyphs, settings };
}

let pixelFont: GlyphFile | null = null;
let scriptFont: GlyphFile | null = null;

function loadPixelFont(): GlyphFile {
  if (!pixelFont) pixelFont = readGlyphFile('art/fonts/font.px');
  return pixelFont;
}

function loadScriptFont(): GlyphFile {
  if (!scriptFont) scriptFont = readGlyphFile('art/fonts/script.px');
  return scriptFont;
}

export const CELL_WIDTH = 6;
export const CELL_HEIGHT = 8;

/** Draws text in the 6×8 font; returns the width used. Unknown characters draw as '?'. */
export function drawText(layer: Layer, text: string, left: number, top: number, ink: Ink): number {
  const { glyphs } = loadPixelFont();
  [...text].forEach((character, index) => {
    const glyph = glyphs.get(character) ?? glyphs.get('?')!;
    glyph.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === '#') layer.px(left + index * CELL_WIDTH + x, top + y, ink);
    });
  });
  return text.length * CELL_WIDTH - 1;
}

export function textWidth(text: string): number {
  return [...text].length * CELL_WIDTH - 1;
}

// The smallest clear space between two script letters, in pixels.
const SCRIPT_LETTER_GAP = 2;

/** For each row: the first and last inked column of a glyph, or null for an empty row. */
function inkSpans(glyph: Glyph): ({ first: number; last: number } | null)[] {
  return glyph.map((row) => (row.includes('#') ? { first: row.indexOf('#'), last: row.lastIndexOf('#') } : null));
}

/**
 * How far right of the previous letter's left edge the next letter may start. Italic letters
 * lean, so their boxes overlap: we slide the next letter left until, on some row (or the rows
 * next to it), its ink comes within SCRIPT_LETTER_GAP of the previous letter's ink.
 */
function kernedAdvance(previous: Glyph, next: Glyph, boldExtra: number): number {
  const before = inkSpans(previous);
  const after = inkSpans(next);
  let advance = -Infinity;
  for (let y = 0; y < after.length; y++) {
    const span = after[y];
    if (!span) continue;
    for (const nearY of [y - 1, y, y + 1]) {
      const other = before[nearY];
      if (!other) continue;
      advance = Math.max(advance, other.last + boldExtra + SCRIPT_LETTER_GAP - span.first);
    }
  }
  // Letters that never face each other (e.g. a comma after a tall letter) just sit side by side.
  return advance === -Infinity ? previous[0].length + boldExtra : advance;
}

/**
 * Draws script lettering, each letter kerned against the one before it.
 * `bold` thickens each stroke by one pixel to the right, like the remake's heavy sign lettering.
 */
export function drawScript(layer: Layer, text: string, left: number, top: number, ink: Ink, bold: boolean): { width: number; height: number } {
  const { glyphs, settings } = loadScriptFont();
  const spaceWidth = Number(settings.space ?? 5);
  const boldExtra = bold ? 1 : 0;
  let x = left;
  let previous: Glyph | null = null;
  let right = left; // the right edge of the ink so far
  for (const character of text) {
    if (character === ' ') {
      if (previous) x += previous[0].length + boldExtra;
      x += spaceWidth;
      previous = null;
      continue;
    }
    const glyph = glyphs.get(character);
    if (!glyph) throw new Error(`The script font has no '${character}'`);
    if (previous) x += kernedAdvance(previous, glyph, boldExtra);
    glyph.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '#') continue;
        layer.px(x + i, top + y, ink);
        if (bold) layer.px(x + i + 1, top + y, ink);
        right = Math.max(right, x + i + 1 + boldExtra);
      }
    });
    previous = glyph;
  }
  return { width: right - left, height: Number(settings.height) };
}

/** Rows of the script font that actually hold ink for this text (so the sign box can hug it). */
export function scriptInkRows(text: string): { first: number; last: number } {
  const { glyphs } = loadScriptFont();
  let first = Infinity;
  let last = -Infinity;
  for (const character of text) {
    glyphs.get(character)?.forEach((row, y) => {
      if (row.includes('#')) { first = Math.min(first, y); last = Math.max(last, y); }
    });
  }
  return { first, last };
}

/**
 * font.png: every glyph in a 16-column grid of 6×8 cells, white ink on transparent so the
 * engine can tint it any colour. font.json lists the characters in grid order.
 */
export function buildFont(): void {
  const { glyphs } = loadPixelFont();
  const characters = [...glyphs.keys()];
  const columns = 16;
  const rows = Math.ceil(characters.length / columns);
  const sheet = new Layer(columns * CELL_WIDTH, rows * CELL_HEIGHT);
  characters.forEach((character, index) => {
    drawText(sheet, character, (index % columns) * CELL_WIDTH, Math.floor(index / columns) * CELL_HEIGHT, '#FFFFFF');
  });
  saveGfx('font', [sheet]);
  saveJson('font.json', {
    cellW: CELL_WIDTH,
    cellH: CELL_HEIGHT,
    columns,
    chars: characters.join(''),
    note: 'White ink on transparent: tint it. Glyph n is at column n % columns, row floor(n / columns). Unknown characters: draw ?.',
  });
}
