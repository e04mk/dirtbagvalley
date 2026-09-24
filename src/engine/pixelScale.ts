// Scales the 320x240 canvas up by the largest whole number that fits the window.
// Whole-number scaling keeps every art pixel the same size; the rest is black letterbox.

import { SCREEN_WIDTH, SCREEN_HEIGHT } from './layout';

export function largestIntegerScale(windowWidth: number, windowHeight: number): number {
  const scale = Math.floor(Math.min(windowWidth / SCREEN_WIDTH, windowHeight / SCREEN_HEIGHT));
  return Math.max(1, scale);
}

// The canvas keeps its 320x240 resolution; only its CSS size changes, with no smoothing.
export function fitCanvasToWindow(canvas: HTMLCanvasElement): void {
  const apply = () => {
    const scale = largestIntegerScale(window.innerWidth, window.innerHeight);
    canvas.style.width = `${SCREEN_WIDTH * scale}px`;
    canvas.style.height = `${SCREEN_HEIGHT * scale}px`;
    canvas.style.imageRendering = 'pixelated';
  };
  apply();
  window.addEventListener('resize', apply);
}
