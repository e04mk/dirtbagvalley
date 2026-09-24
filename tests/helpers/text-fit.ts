// Word-wraps text the way a fixed-width dialogue box does, so tests can check it fits.
// The limits come from docs/contracts.md section 2: 52 characters per line, 4 lines per box.

export const charsPerLine = 52;
export const linesPerBox = 4;
export const barkMaxChars = 30;

// Characters the 6x8 pixel font must have: printable ASCII, the Swedish letters, and the
// arrows used in key hints and the 'up' exit marker.
const fontCharacters = /^[\x20-\x7EåäöÅÄÖ←→↑↓▲\n]*$/;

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
export function textFitProblems(text: string, maxLines: number = linesPerBox): string[] {
  const problems: string[] = [];
  const lines = wrapText(text);
  if (lines.length > maxLines) {
    problems.push(`wraps to ${lines.length} lines (max ${maxLines})`);
  }
  for (const line of lines) {
    if (line.length > charsPerLine) {
      problems.push(`word too long for a line: "${line}"`);
    }
  }
  if (!fontCharacters.test(text)) {
    const bad = [...text].filter((ch) => !fontCharacters.test(ch));
    problems.push(`characters missing from the font: ${JSON.stringify(bad.join(''))}`);
  }
  return problems;
}
