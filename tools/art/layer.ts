// A drawing surface of palette indices, with the few shapes the backgrounds and sprites need.
// Empty pixels are -1, so layers can be stacked and outlined like cut-out paper.
import { colourIndex } from './palette';

/** A colour as '#RRGGBB' or as a palette index. */
export type Ink = string | number;
export type Point = [number, number];

export const EMPTY = -1;

function toIndex(ink: Ink): number {
  return typeof ink === 'number' ? ink : colourIndex(ink);
}

export class Layer {
  readonly width: number;
  readonly height: number;
  readonly pixels: Int16Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.pixels = new Int16Array(width * height).fill(EMPTY);
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  get(x: number, y: number): number {
    x = Math.round(x);
    y = Math.round(y);
    return this.inside(x, y) ? this.pixels[y * this.width + x] : EMPTY;
  }

  isSet(x: number, y: number): boolean {
    return this.get(x, y) !== EMPTY;
  }

  px(x: number, y: number, ink: Ink): void {
    x = Math.round(x);
    y = Math.round(y);
    if (this.inside(x, y)) this.pixels[y * this.width + x] = toIndex(ink);
  }

  clear(x: number, y: number): void {
    if (this.inside(x, y)) this.pixels[y * this.width + x] = EMPTY;
  }

  rect(x: number, y: number, w: number, h: number, ink: Ink): void {
    const index = toIndex(ink);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, index);
  }

  /** Bresenham line, 1 px wide. */
  line(x0: number, y0: number, x1: number, y1: number, ink: Ink): void {
    const index = toIndex(ink);
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const stepX = x0 < x1 ? 1 : -1;
    const stepY = y0 < y1 ? 1 : -1;
    let error = dx + dy;
    for (;;) {
      this.px(x0, y0, index);
      if (x0 === x1 && y0 === y1) break;
      const doubled = 2 * error;
      if (doubled >= dy) { error += dy; x0 += stepX; }
      if (doubled <= dx) { error += dx; y0 += stepY; }
    }
  }

  /** A line through several points. */
  path(points: Point[], ink: Ink): void {
    for (let i = 0; i + 1 < points.length; i++) {
      this.line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], ink);
    }
  }

  /** Filled polygon (even-odd scanline fill, sampled at pixel centres). */
  poly(points: Point[], ink: Ink): void {
    const index = toIndex(ink);
    let top = Infinity;
    let bottom = -Infinity;
    for (const point of points) { top = Math.min(top, point[1]); bottom = Math.max(bottom, point[1]); }
    for (let y = Math.floor(top); y <= Math.ceil(bottom); y++) {
      const centreY = y + 0.5;
      const crossings: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        if ((a[1] <= centreY && b[1] > centreY) || (b[1] <= centreY && a[1] > centreY)) {
          crossings.push(a[0] + ((centreY - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      crossings.sort((a, b) => a - b);
      for (let k = 0; k + 1 < crossings.length; k += 2) {
        for (let x = Math.round(crossings[k]); x < Math.round(crossings[k + 1]); x++) this.px(x, y, index);
      }
    }
  }

  /** Filled ellipse. */
  ellipse(centreX: number, centreY: number, radiusX: number, radiusY: number, ink: Ink): void {
    const index = toIndex(ink);
    for (let y = -radiusY; y <= radiusY; y++) {
      const half = Math.round(radiusX * Math.sqrt(Math.max(0, 1 - (y * y) / (radiusY * radiusY))));
      for (let x = -half; x <= half; x++) this.px(centreX + x, centreY + y, index);
    }
  }

  /** Paints a 1 px line around every filled shape, into the empty pixels next to it. */
  outline(ink: Ink = '#000000'): this {
    const index = toIndex(ink);
    const before = new Int16Array(this.pixels);
    const filled = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < this.width && y < this.height && before[y * this.width + x] !== EMPTY;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (filled(x, y)) continue;
        if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
          this.pixels[y * this.width + x] = index;
        }
      }
    }
    return this;
  }

  /** Copies the filled pixels of another layer onto this one. */
  blit(source: Layer, left: number, top: number, flip = false): void {
    left = Math.round(left);
    top = Math.round(top);
    for (let y = 0; y < source.height; y++) {
      for (let x = 0; x < source.width; x++) {
        const value = source.pixels[y * source.width + (flip ? source.width - 1 - x : x)];
        if (value !== EMPTY) this.px(left + x, top + y, value);
      }
    }
  }

  /** Calls visit(x, y) for every filled pixel. */
  forEachFilled(visit: (x: number, y: number, value: number) => void): void {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const value = this.pixels[y * this.width + x];
        if (value !== EMPTY) visit(x, y, value);
      }
    }
  }

  /** Swaps one colour for another everywhere. */
  recolour(from: Ink, to: Ink): void {
    const fromIndex = toIndex(from);
    const toIdx = toIndex(to);
    for (let i = 0; i < this.pixels.length; i++) if (this.pixels[i] === fromIndex) this.pixels[i] = toIdx;
  }
}

/** A layer with a shape drawn by `draw`, then outlined in black: one cut-out body part. */
export function outlinedPart(width: number, height: number, draw: (part: Layer) => void, ink: Ink = '#000000'): Layer {
  const part = new Layer(width, height);
  draw(part);
  return part.outline(ink);
}
