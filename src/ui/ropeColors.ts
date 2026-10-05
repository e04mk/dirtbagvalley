// The climbing rope's look, shared by the crag climb and the fixed rope down to the camp strip:
// the artist's 1x4 fx_rope colours (the twist), drawn as a 1 px vertical line.

import Phaser from 'phaser';
import { hasGfx } from '../engine/gfx';

// Cyan with a darker twist every 4th pixel, used if the artist's fx_rope isn't there.
const FALLBACK_ROPE = [0x00cccc, 0x00cccc, 0x00cccc, 0x009999];

// Reads the rope's colours from the artist's 1x4 fx_rope picture.
export function readRopeColors(scene: Phaser.Scene): number[] {
  if (!hasGfx(scene, 'fx_rope')) return FALLBACK_ROPE;
  const source = scene.textures.get('fx_rope').getSourceImage() as HTMLImageElement;
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d')!;
  context.drawImage(source, 0, 0);
  const pixels = context.getImageData(0, 0, 1, source.height).data;
  const colors: number[] = [];
  for (let i = 0; i < pixels.length; i += 4) colors.push((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]);
  return colors.length > 0 ? colors : FALLBACK_ROPE;
}

// A 1 px rope from fromY down to toY, each pixel coloured from the 4-pixel pattern.
export function drawRopeLine(graphics: Phaser.GameObjects.Graphics, colors: number[], x: number, fromY: number, toY: number): void {
  for (let y = fromY; y < toY; y++) {
    graphics.fillStyle(colors[y % colors.length]).fillRect(x, y, 1, 1);
  }
}
