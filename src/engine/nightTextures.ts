// Night copies of every sprite texture, made at load with palette.json's night remap
// (contracts section 11), so sprites match the artist's drawn night backgrounds.

import Phaser from 'phaser';
import { allGfxEntries } from './gfx';
import { palette } from './palette';

export const NIGHT_SUFFIX = '__night';

// Backgrounds have their own drawn night versions, the font is recoloured separately, the
// strip is remapped at runtime, and some art is already drawn in night colours.
const ALREADY_NIGHT = ['fx_benighted'];

function needsNightCopy(id: string): boolean {
  return !id.startsWith('bg_') && id !== 'font' && !id.startsWith('strip_') && !ALREADY_NIGHT.includes(id);
}

function nightColorLookup(): Map<number, number> {
  const lookup = new Map<number, number>();
  for (const [from, to] of palette.night) lookup.set(palette.colors[from], palette.colors[to]);
  return lookup;
}

export function buildNightTextures(scene: Phaser.Scene): void {
  const lookup = nightColorLookup();
  for (const entry of allGfxEntries()) {
    if (!needsNightCopy(entry.id) || !scene.textures.exists(entry.id)) continue;
    const source = scene.textures.get(entry.id).getSourceImage() as HTMLImageElement;
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(source, 0, 0);
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = image.data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const color = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
      const night = lookup.get(color);
      if (night === undefined) continue;
      data[i] = (night >> 16) & 0xff;
      data[i + 1] = (night >> 8) & 0xff;
      data[i + 2] = night & 0xff;
    }
    context.putImageData(image, 0, 0);
    const texture = scene.textures.addCanvas(entry.id + NIGHT_SUFFIX, canvas)!;
    // Sprite sheets need the same numbered frames as the day texture.
    if (entry.frameW && entry.frames) {
      for (let frame = 0; frame < entry.frames; frame++) {
        texture.add(frame, 0, frame * entry.frameW, 0, entry.frameW, entry.h);
      }
    }
  }
}

// The texture key to draw: the night copy when it's night and one exists.
export function dayOrNightKey(scene: Phaser.Scene, key: string, night: boolean): string {
  const nightKey = key + NIGHT_SUFFIX;
  return night && scene.textures.exists(nightKey) ? nightKey : key;
}
