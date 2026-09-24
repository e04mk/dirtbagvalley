// Campfire flames: a steady flame shape (tall in the middle, yellow core, orange body, red tips)
// with small hand-picked changes per frame and the odd spark. Played at about 7 frames a second.
import { Layer } from '../layer';

// Column heights as a fraction of the full height, one row of numbers per frame.
// Each frame nudges a few columns so the fire flickers but keeps its shape.
const FRAME_SHAPES = [
  [0.3, 0.5, 0.7, 0.85, 1.0, 0.9, 0.75, 0.55, 0.35],
  [0.25, 0.55, 0.65, 0.95, 0.85, 1.0, 0.7, 0.5, 0.3],
  [0.35, 0.45, 0.75, 0.9, 1.0, 0.8, 0.8, 0.45, 0.35],
  [0.3, 0.5, 0.8, 0.8, 0.95, 0.95, 0.65, 0.6, 0.25],
];
// Where a spark floats in each frame, relative to the flame's top middle (null: no spark).
const SPARKS: ([number, number] | null)[] = [null, [2, -2], null, [-1, -4]];

export const FIRE_FRAMES = FRAME_SHAPES.length;

/** Draws frame `frame` of a fire `height` tall, 9 columns wide, standing on `baseY`. */
export function drawFlames(layer: Layer, left: number, baseY: number, height: number, frame: number): void {
  const shape = FRAME_SHAPES[frame % FRAME_SHAPES.length];
  shape.forEach((fraction, column) => {
    const columnHeight = Math.max(1, Math.round(fraction * height));
    for (let y = 0; y < columnHeight; y++) {
      const colour = y < columnHeight * 0.35 ? '#FFCC00' : y < columnHeight * 0.75 ? '#FF6600' : '#FF3300';
      layer.px(left + column, baseY - y, colour);
    }
  });
  const spark = SPARKS[frame % SPARKS.length];
  if (spark) layer.px(left + 4 + spark[0], baseY - height + spark[1], '#FFCC00');
}

/** A small world-view campfire sprite: flames only, 13×14, for the fire ring drawn in backgrounds. */
export function campfireFrames(): Layer[] {
  const frames: Layer[] = [];
  for (let frame = 0; frame < FIRE_FRAMES; frame++) {
    const layer = new Layer(13, 14);
    drawFlames(layer, 2, 13, 9, frame);
    frames.push(layer);
  }
  return frames;
}
