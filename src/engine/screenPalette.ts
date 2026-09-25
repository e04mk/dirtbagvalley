// Palette effects applied to the finished 320x240 frame: the night remap and colour cycling.
// Old Macs did this by changing the hardware palette; we do it by recolouring pixels by lookup.

import { palette, nightRemapFor, isPaletteColor } from './palette';
import { WORLD_Y, WORLD_HEIGHT, STRIP_Y, STRIP_HEIGHT } from './layout';

// Canvas pixels are read as 32-bit numbers in the byte order A,B,G,R (little-endian).
function toPixel(color: number): number {
  const red = (color >> 16) & 0xff;
  const green = (color >> 8) & 0xff;
  const blue = color & 0xff;
  return (0xff << 24 | blue << 16 | green << 8 | red) >>> 0;
}

function fromPixel(pixel: number): number {
  const red = pixel & 0xff;
  const green = (pixel >> 8) & 0xff;
  const blue = (pixel >> 16) & 0xff;
  return (red << 16) | (green << 8) | blue;
}

// The screen areas that can be night-remapped separately. The world is skipped when the
// artist drew a night background (remapping it again would darken it twice).
export type NightArea = 'world' | 'strip';
const AREA_ROWS: Record<NightArea, { top: number; bottom: number }> = {
  world: { top: WORLD_Y, bottom: WORLD_Y + WORLD_HEIGHT },
  strip: { top: STRIP_Y, bottom: STRIP_Y + STRIP_HEIGHT },
};
const nightAreas: Record<NightArea, string | null> = { world: null, strip: null };

// Today's weather remap for the world view (a darker sky in a cold snap), if the palette has one.
let weatherKind: string | null = null;

export function setWeatherLook(kind: string | null): void {
  weatherKind = kind;
}

// Set by each scene from the sim's phase: the location whose night remap to use, or null for day.
export function setNight(area: NightArea, locationId: string | null): void {
  nightAreas[area] = locationId;
}

// Builds colour -> colour for this moment: first cycling, then the night remap on top.
function buildLookup(timeMs: number, nightLocation: string | null, applyWeather = false): Map<number, number> {
  const indexMap = new Map<number, number>();
  for (const range of palette.cycles) {
    const step = Math.floor(timeMs / range.speedMs);
    range.indices.forEach((index, position) => {
      const shifted = range.indices[(position + step) % range.indices.length];
      indexMap.set(index, shifted);
    });
  }
  const night = nightLocation === null ? new Map<number, number>() : nightRemapFor(nightLocation);
  const weather = weatherKind && applyWeather ? palette.weather[weatherKind] ?? new Map<number, number>() : new Map<number, number>();
  const lookup = new Map<number, number>();
  for (let index = 0; index < palette.colors.length; index++) {
    const afterCycle = indexMap.get(index) ?? index;
    const afterWeather = weather.get(afterCycle) ?? afterCycle;
    const afterNight = night.get(afterWeather) ?? afterWeather;
    if (afterNight !== index) lookup.set(toPixel(palette.colors[index]), toPixel(palette.colors[afterNight]));
  }
  return lookup;
}

export function applyScreenPalette(context: CanvasRenderingContext2D, timeMs: number): void {
  const dayLookup = buildLookup(timeMs, null);
  const areaLookups = (Object.keys(AREA_ROWS) as NightArea[]).map(area => ({
    rows: AREA_ROWS[area],
    // Weather only colours the world view; the status bar and strip keep their own look.
    lookup: area === 'world' && weatherKind !== null
      ? buildLookup(timeMs, nightAreas[area], true)
      : nightAreas[area] === null ? dayLookup : buildLookup(timeMs, nightAreas[area]),
  }));
  if (areaLookups.every(area => area.lookup.size === 0) && dayLookup.size === 0) return;
  const { width, height } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const pixels = new Uint32Array(image.data.buffer);
  for (let y = 0; y < height; y++) {
    const area = areaLookups.find(candidate => y >= candidate.rows.top && y < candidate.rows.bottom);
    const lookup = area ? area.lookup : dayLookup;
    if (lookup.size === 0) continue;
    for (let i = y * width; i < (y + 1) * width; i++) {
      const replacement = lookup.get(pixels[i]);
      if (replacement !== undefined) pixels[i] = replacement;
    }
  }
  context.putImageData(image, 0, 0);
}

export type PaletteReport = {
  pixels: number;
  distinctColors: number;
  offPalettePixels: number;
  offPaletteColors: string[];   // up to 16 examples, "#RRGGBB"
  paletteIsStub: boolean;
};

// The palette render test: every pixel on screen must be an exact palette colour.
export function paletteReport(context: CanvasRenderingContext2D): PaletteReport {
  const { width, height } = context.canvas;
  const pixels = new Uint32Array(context.getImageData(0, 0, width, height).data.buffer);
  const seen = new Set<number>();
  const offColors = new Set<number>();
  let offPalettePixels = 0;
  for (const pixel of pixels) {
    const color = fromPixel(pixel);
    seen.add(color);
    // A transparent pixel means nothing was drawn there, which would show the page behind.
    const alpha = pixel >>> 24;
    if (alpha !== 0xff || !isPaletteColor(color)) {
      offPalettePixels++;
      offColors.add(color);
    }
  }
  return {
    pixels: pixels.length,
    distinctColors: seen.size,
    offPalettePixels,
    offPaletteColors: [...offColors].slice(0, 16).map(c => '#' + c.toString(16).padStart(6, '0')),
    paletteIsStub: palette.isStub,
  };
}
