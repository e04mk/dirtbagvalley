// Word-wraps text the way a fixed-width dialogue box does, so tests can check it fits.
// The limits come from docs/contracts.md section 2: 52 characters per line, 4 lines per box.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const charsPerLine = 52;
export const linesPerBox = 4;
export const barkMaxChars = 30;

// The glyphs the pixel font really has (from the artist's font.json). Before the font is built,
// fall back to what it must have: printable ASCII, the Swedish letters and the key-hint arrows and markers.
const fontJsonPath = join(import.meta.dirname, '..', '..', 'public', 'assets', 'gfx', 'font.json');
const fontGlyphs: Set<string> = existsSync(fontJsonPath)
  ? new Set([...(JSON.parse(readFileSync(fontJsonPath, 'utf8')).chars as string)])
  : new Set([...' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~åäöÅÄÖ←→↑↓▲▼']);

function inFont(character: string): boolean {
  return character === '\n' || fontGlyphs.has(character);
}

// Splits on explicit newlines, then greedily fills each line word by word.
// A single word longer than a line is kept whole, so the caller sees it as too long.
export function wrapText(text: string, width: number = charsPerLine): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let current = '';
    for (const word of paragraph.split(' ')) {
      if (current === '') {
        current = word;
      } else if (current.length + 1 + word.length <= width) {
        current = current + ' ' + word;
      } else {
        lines.push(current);
        current = word;
      }
    }
    lines.push(current);
  }
  return lines;
}

// Returns a list of problems (empty when the text fits in one dialogue box).
export function textFitProblems(text: string, maxLines: number = linesPerBox, width: number = charsPerLine): string[] {
  const problems: string[] = [];
  const lines = wrapText(text, width);
  if (lines.length > maxLines) {
    problems.push(`wraps to ${lines.length} lines (max ${maxLines})`);
  }
  for (const line of lines) {
    if (line.length > width) {
      problems.push(`word too long for a line: "${line}"`);
    }
  }
  const bad = [...text].filter((character) => !inFont(character));
  if (bad.length > 0) {
    problems.push(`characters missing from the font: ${JSON.stringify(bad.join(''))}`);
  }
  return problems;
}
