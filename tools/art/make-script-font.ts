// One-off helper: rasterises the URW Z003 font (a Zapf Chancery clone) into art/fonts/script.px,
// the pixel script lettering for location signs. After that the .px file is the source and can be
// touched up by hand; `npm run art` never runs this. Usage: npx tsx tools/art/make-script-font.ts
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';

const POINT_SIZE = 22;
const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,\'-&!?ÅÄÖåäöé';

function renderGlyph(character: string, folder: string): string[] {
  const file = join(folder, 'glyph.png');
  // "|" on both sides keeps the label the same height and baseline for every glyph; we cut them off after.
  execFileSync('magick', [
    '-background', 'white', '-fill', 'black', '-font', 'Z003-Medium-Italic', '-pointsize', String(POINT_SIZE),
    `label:${character}`, '-threshold', '55%', '-type', 'Grayscale', file,
  ]);
  const image = PNG.sync.read(readFileSync(file));
  const rows: string[] = [];
  for (let y = 0; y < image.height; y++) {
    let row = '';
    for (let x = 0; x < image.width; x++) row += image.data[(y * image.width + x) * 4] < 128 ? '#' : '.';
    rows.push(row);
  }
  return rows;
}

/** Cuts empty columns off both sides; keeps all rows so every glyph shares one baseline. */
function trimColumns(rows: string[]): string[] {
  const width = rows[0].length;
  let left = width;
  let right = -1;
  for (const row of rows) {
    const first = row.indexOf('#');
    if (first >= 0) { left = Math.min(left, first); right = Math.max(right, row.lastIndexOf('#')); }
  }
  if (right < 0) return rows.map(() => '...');
  return rows.map((row) => row.slice(left, right + 1));
}

/** Cuts the rows that no glyph uses off the top and bottom, the same for all glyphs. */
function trimSharedRows(glyphs: string[][]): string[][] {
  const height = glyphs[0].length;
  let top = height;
  let bottom = -1;
  for (const rows of glyphs) {
    rows.forEach((row, y) => { if (row.includes('#')) { top = Math.min(top, y); bottom = Math.max(bottom, y); } });
  }
  return glyphs.map((rows) => rows.slice(top, bottom + 1));
}

const folder = mkdtempSync(join(tmpdir(), 'script-font-'));
const glyphs = trimSharedRows([...CHARACTERS].map((character) => trimColumns(renderGlyph(character, folder))));
// The baseline is the bottom of a capital H, counted in the trimmed rows.
const baseline = 1 + glyphs[CHARACTERS.indexOf('H')].findLastIndex((row) => row.includes('#'));
const lines = [
  '# Pixel script lettering for location signs, first rasterised from URW Z003 at ' + POINT_SIZE + ' pt.',
  '# Hand edits are welcome: # is ink, . is empty. Every glyph has the same number of rows.',
  `height ${glyphs[0].length}`,
  `baseline ${baseline}`,
  'space 5',
];
[...CHARACTERS].forEach((character, index) => {
  lines.push(`glyph ${character}`);
  lines.push(...glyphs[index]);
});
writeFileSync('art/fonts/script.px', lines.join('\n') + '\n');
console.log(`wrote art/fonts/script.px (${CHARACTERS.length} glyphs, ${glyphs[0].length} rows)`);
