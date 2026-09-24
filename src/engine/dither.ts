// The Mac-style dithered fade: a 4x4 ordered (Bayer) pattern fills the screen with black one
// step at a time, so a fade never needs colours outside the palette or alpha blending.

import Phaser from 'phaser';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from './layout';

const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const DITHER_LEVELS = 16;

export function ditherKey(level: number): string {
  return `dither_${level}`;
}

// Makes 17 full-screen textures: level 0 is clear, level 16 is solid black.
export function buildDitherTextures(scene: Phaser.Scene): void {
  for (let level = 0; level <= DITHER_LEVELS; level++) {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_WIDTH;
    canvas.height = SCREEN_HEIGHT;
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);
    for (let y = 0; y < SCREEN_HEIGHT; y++) {
      for (let x = 0; x < SCREEN_WIDTH; x++) {
        if (BAYER_4X4[(y & 3) * 4 + (x & 3)] < level) image.data[(y * SCREEN_WIDTH + x) * 4 + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    scene.textures.addCanvas(ditherKey(level), canvas);
  }
}
