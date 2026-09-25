// Loads art/palette.json (the Mac system palette plus night remaps and colour-cycling ranges)
// and answers questions about it. Falls back to a generated stub while the file doesn't exist.

import { macSystemPalette } from './macPalette';

// A range of palette entries whose colours rotate, like the campfire or falling water.
export type CycleRange = {
  name: string;
  indices: number[];
  speedMs: number;   // time between steps
};

export type Palette = {
  colors: number[];                                   // 256 entries, 0xRRGGBB
  night: Map<number, number>;                         // palette index -> palette index
  nightByLocation: Record<string, Map<number, number>>;
  weather: Record<string, Map<number, number>>;   // e.g. cold_snap: a darker, colder sky
  cycles: CycleRange[];
  isStub: boolean;                                    // true until art/palette.json exists
};

// The JSON as the artist writes it. Colours may be "#RRGGBB" strings or [r, g, b] arrays.
type PaletteFile = {
  colors: (string | number[])[];
  night?: Record<string, number>;
  nightByLocation?: Record<string, Record<string, number>>;
  weather?: Record<string, Record<string, number>>;
  storm?: Record<string, number>;       // the artist may also give these at the top level
  coldSnap?: Record<string, number>;
  cycle?: { name?: string; indices: number[]; speedMs: number }[];
};

// import.meta.glob returns an empty object when the file is missing, so a missing palette
// is not a build error. That is what lets the engine run before the artist's file exists.
const paletteFiles = import.meta.glob<PaletteFile>('/art/palette.json', { eager: true, import: 'default' });

function parseColor(value: string | number[]): number {
  if (typeof value === 'string') return parseInt(value.replace('#', ''), 16);
  return (value[0] << 16) | (value[1] << 8) | value[2];
}

function parseRemap(remap: Record<string, number> | undefined): Map<number, number> {
  const result = new Map<number, number>();
  for (const [from, to] of Object.entries(remap ?? {})) result.set(Number(from), to);
  return result;
}

export function parsePalette(file: PaletteFile): Palette {
  const nightByLocation: Record<string, Map<number, number>> = {};
  for (const [locationId, remap] of Object.entries(file.nightByLocation ?? {})) {
    nightByLocation[locationId] = parseRemap(remap);
  }
  const weather: Record<string, Map<number, number>> = {};
  for (const [kind, remap] of Object.entries(file.weather ?? {})) weather[kind] = parseRemap(remap);
  if (file.storm) weather.storm = parseRemap(file.storm);
  if (file.coldSnap) weather.cold_snap = parseRemap(file.coldSnap);
  return {
    colors: file.colors.map(parseColor),
    night: parseRemap(file.night),
    nightByLocation,
    weather,
    cycles: (file.cycle ?? []).map((range, i) => ({
      name: range.name ?? `cycle_${i}`,
      indices: range.indices,
      speedMs: range.speedMs,
    })),
    isStub: false,
  };
}

function loadPalette(): Palette {
  const file = Object.values(paletteFiles)[0];
  if (file) return parsePalette(file);
  return { colors: macSystemPalette(), night: new Map(), nightByLocation: {}, weather: {}, cycles: [], isStub: true };
}

export const palette: Palette = loadPalette();

const allowedColors = new Set(palette.colors);

export function isPaletteColor(color: number): boolean {
  return allowedColors.has(color);
}

// The index of an exact palette colour, or -1. Used to map screen pixels back to indices.
export function paletteIndexOf(color: number): number {
  return palette.colors.indexOf(color);
}

// The night remap for a location: the default remap with the location's overrides on top.
export function nightRemapFor(locationId: string): Map<number, number> {
  const merged = new Map(palette.night);
  for (const [from, to] of palette.nightByLocation[locationId] ?? []) merged.set(from, to);
  return merged;
}
