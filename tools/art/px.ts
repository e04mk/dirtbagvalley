// Reads .px files: sprites drawn as text, one character per pixel.
//
//   # comments start with #
//   size 24x40              every frame is this big
//   at 120 96               (overlays only) where the top-left corner goes on the background
//   legend                  then one line per character: `k #000000` or `. transparent`
//   anim walk 8 1 2 3 4     animation name, frames per second, frame numbers
//   frame                   followed by exactly `height` rows of `width` characters
import { readFileSync } from 'node:fs';
import { Layer, EMPTY } from './layer';
import { colourIndex } from './palette';

export type PxSprite = {
  width: number;
  height: number;
  frames: Layer[];
  anims: Record<string, { frames: number[]; fps: number }>;
  at: [number, number] | null;
};

export function parsePx(path: string): PxSprite {
  const lines = readFileSync(path, 'utf8').split('\n').map((line) => line.replace(/\r$/, ''));
  const legend = new Map<string, number>();
  const anims: PxSprite['anims'] = {};
  const frames: Layer[] = [];
  let width = 0;
  let height = 0;
  let at: [number, number] | null = null;
  // `as` widens the type: TypeScript can't see the forEach below changing it.
  let section = 'header' as 'header' | 'legend' | 'frame';
  let rows: string[] = [];

  const fail = (lineNumber: number, message: string) => {
    throw new Error(`${path}:${lineNumber + 1}: ${message}`);
  };
  const finishFrame = (lineNumber: number) => {
    if (rows.length !== height) fail(lineNumber, `frame ${frames.length} has ${rows.length} rows, expected ${height}`);
    const frame = new Layer(width, height);
    rows.forEach((row, y) => {
      for (let x = 0; x < width; x++) {
        const index = legend.get(row[x]);
        if (index === undefined) fail(lineNumber, `character '${row[x]}' is not in the legend`);
        if (index !== EMPTY) frame.px(x, y, index as number);
      }
    });
    frames.push(frame);
    rows = [];
  };

  lines.forEach((line, lineNumber) => {
    // Inside a frame every non-empty line is a row (a row may start with '#' if that is in the legend).
    if (section === 'frame' && line.length > 0 && !line.startsWith('frame')) {
      if (line.length !== width) fail(lineNumber, `row is ${line.length} wide, expected ${width}`);
      rows.push(line);
      return;
    }
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) return;
    const words = trimmed.split(/\s+/);
    const keyword = words[0];
    if (keyword === 'size') {
      [width, height] = words[1].split('x').map(Number);
    } else if (keyword === 'at') {
      at = [Number(words[1]), Number(words[2])];
    } else if (keyword === 'legend') {
      section = 'legend';
    } else if (keyword === 'anim') {
      anims[words[1]] = { fps: Number(words[2]), frames: words.slice(3).map(Number) };
    } else if (keyword === 'frame') {
      if (section === 'frame') finishFrame(lineNumber);
      if (!width || !height) fail(lineNumber, 'size must come before the first frame');
      section = 'frame';
    } else if (section === 'legend') {
      // The legend character itself may be '#', so read it from the raw line.
      const character = line.trimStart()[0];
      const value = line.trimStart().slice(1).trim();
      legend.set(character, value === 'transparent' ? EMPTY : colourIndex(value));
    } else {
      fail(lineNumber, `unknown line: ${trimmed}`);
    }
  });
  if (section === 'frame') finishFrame(lines.length);
  if (frames.length === 0) throw new Error(`${path}: no frames`);
  return { width, height, frames, anims, at };
}

/** Writes frames back out as .px text, choosing one legend character per colour. */
export function formatPx(
  frames: Layer[],
  legendNames: Record<string, string>,
  anims: PxSprite['anims'],
  comments: string[],
  paletteColours: string[],
): string {
  const { width, height } = frames[0];
  const characterFor = new Map<number, string>([[EMPTY, '.']]);
  const lines: string[] = comments.map((comment) => '# ' + comment);
  lines.push(`size ${width}x${height}`, 'legend', '  . transparent');
  const spare = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  for (const frame of frames) {
    frame.pixels.forEach((value) => {
      if (characterFor.has(value)) return;
      const colour = paletteColours[value];
      // A spare letter must not be one the legend reserves for another colour.
      const taken = new Set([...characterFor.values(), ...Object.values(legendNames)]);
      const wanted = legendNames[colour] ?? [...spare].find((c) => !taken.has(c));
      if (!wanted) throw new Error('ran out of legend characters');
      characterFor.set(value, wanted);
      lines.push(`  ${wanted} ${colour}`);
    });
  }
  for (const [name, anim] of Object.entries(anims)) lines.push(`anim ${name} ${anim.fps} ${anim.frames.join(' ')}`);
  frames.forEach((frame, index) => {
    lines.push(`frame ${index}`);
    for (let y = 0; y < height; y++) {
      let row = '';
      for (let x = 0; x < width; x++) row += characterFor.get(frame.get(x, y));
      lines.push(row);
    }
  });
  return lines.join('\n') + '\n';
}
