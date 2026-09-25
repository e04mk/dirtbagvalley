// Loads art/palette.json and turns '#RRGGBB' colours into palette indices.
// Every colour the pipeline draws goes through here, so nothing outside the Mac palette slips in.
import { readFileSync } from 'node:fs';

export type Palette = {
  colors: string[];
  transparentIndex: number;
  night: Record<string, number>;
  storm: Record<string, number>;
  coldSnap: Record<string, number>;
  emissive: number[];
  cycle: { name: string; indices: number[]; speedMs: number }[];
};

let loaded: Palette | null = null;

export function palette(): Palette {
  if (!loaded) loaded = JSON.parse(readFileSync('art/palette.json', 'utf8')) as Palette;
  return loaded;
}

/** Forget the cached palette, so a freshly written palette.json is read again. */
export function reloadPalette(): void {
  loaded = null;
}

export function colourIndex(colour: string): number {
  const index = palette().colors.indexOf(colour.toUpperCase());
  if (index < 0) throw new Error(`Colour ${colour} is not in the Mac palette`);
  return index;
}

/** Indices that belong to a colour-cycling range, by range name ('water', 'stars', 'glow'). */
export function cycleIndices(name: string): number[] {
  const range = palette().cycle.find((cycle) => cycle.name === name);
  if (!range) throw new Error(`No cycle range called ${name}`);
  return range.indices;
}

export function nightIndex(index: number): number {
  const target = palette().night[String(index)];
  return target === undefined ? index : target;
}
