// Writes finished graphics to public/assets/gfx/ as indexed PNGs and keeps the manifest entries.
// A sprite with several frames becomes one horizontal strip: frame n starts at x = n × frameW.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Layer, EMPTY } from './layer';
import { palette } from './palette';
import { writeIndexedPng } from './png';

export const GFX_DIR = 'public/assets/gfx';

export type Anim = { frames: number[]; fps: number };

export type ManifestEntry = {
  id: string;
  file: string;
  w: number;
  h: number;
  frames?: number;
  frameW?: number;
  anims?: Record<string, Anim>;
};

const entries: ManifestEntry[] = [];
/** Every finished image, kept for the contact sheet. */
export const builtImages: { id: string; frames: Layer[] }[] = [];

/** Joins frames side by side into one layer. */
export function sheetOf(frames: Layer[]): Layer {
  const { width, height } = frames[0];
  const sheet = new Layer(width * frames.length, height);
  frames.forEach((frame, index) => sheet.blit(frame, index * width, 0));
  return sheet;
}

/** Turns a layer into PNG indices; empty pixels become the transparent index. */
function toIndices(layer: Layer, opaque: boolean, id: string): Uint8Array {
  const transparent = palette().transparentIndex;
  const indices = new Uint8Array(layer.pixels.length);
  layer.pixels.forEach((value, i) => {
    if (value === EMPTY && opaque) throw new Error(`${id}: background has an empty pixel at ${i % layer.width},${Math.floor(i / layer.width)}`);
    indices[i] = value === EMPTY ? transparent : value;
  });
  return indices;
}

/**
 * Saves one image. `opaque` images (backgrounds) must have every pixel filled;
 * the others get a transparent colour.
 */
export function saveGfx(id: string, frames: Layer[], options: { opaque?: boolean; anims?: Record<string, Anim> } = {}): void {
  mkdirSync(GFX_DIR, { recursive: true });
  const sheet = sheetOf(frames);
  const file = `${id}.png`;
  const opaque = options.opaque ?? false;
  writeIndexedPng(join(GFX_DIR, file), sheet.width, sheet.height, toIndices(sheet, opaque, id), palette().colors,
    opaque ? null : palette().transparentIndex);
  const entry: ManifestEntry = { id, file, w: sheet.width, h: sheet.height };
  if (frames.length > 1) {
    entry.frames = frames.length;
    entry.frameW = frames[0].width;
  }
  if (options.anims) entry.anims = options.anims;
  entries.push(entry);
  builtImages.push({ id, frames });
}

/** Saves an extra non-image file (like font.json) next to the PNGs. */
export function saveJson(file: string, data: unknown): void {
  mkdirSync(GFX_DIR, { recursive: true });
  writeFileSync(join(GFX_DIR, file), JSON.stringify(data, null, 1) + '\n');
}

export function writeManifest(): void {
  const sorted = [...entries].sort((a, b) => a.id.localeCompare(b.id));
  saveJson('manifest.json', sorted);
}

/** How many different colours an image uses (the reference scenes use 20–40). */
export function countColours(layer: Layer): number {
  return new Set(layer.pixels.filter((value) => value !== EMPTY)).size;
}
