// Breaks text into lines of at most maxChars characters, at spaces, keeping any '\n' the
// writer put in. The font is fixed-width, so characters are all we need to count.

export const BOX_LINE_CHARS = 52;   // contracts section 2: a box line holds 52 characters

export function wrapText(text: string, maxChars: number = BOX_LINE_CHARS): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const candidate = line === '' ? word : `${line} ${word}`;
      if (candidate.length <= maxChars) {
        line = candidate;
      } else {
        if (line !== '') lines.push(line);
        line = word.slice(0, maxChars);
      }
    }
    lines.push(line);
  }
  return lines;
}
