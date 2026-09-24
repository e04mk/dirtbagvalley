// Building parts in the remake's line-art manner: flat fills cut up by lots of 1 px black lines
// (shingle rows, board seams, stone courses, window mullions), so a building reads as a drawing.
import { Layer } from '../layer';
import { drawText, textWidth } from '../fonts';
import { seededRandom, randomInt } from '../random';

const BLACK = '#000000';

/** A gabled shingle roof seen from the front: rows of shingles with staggered black seams. */
export function shingleRoof(layer: Layer, left: number, top: number, width: number, height: number, overhang: number, colour: string, seam: string): void {
  layer.poly([[left - overhang, top + height], [left + overhang, top], [left + width - overhang, top], [left + width + overhang, top + height]], colour);
  for (let y = top + 2; y < top + height; y += 3) {
    for (let x = left - overhang; x < left + width + overhang; x++) {
      if (!layer.isSet(x, y)) continue;
      layer.px(x, y, seam);
      if ((x + (y % 2) * 3) % 6 === 0 && layer.isSet(x, y + 1)) layer.px(x, y + 1, seam); // staggered joints
    }
  }
  layer.rect(left - overhang, top + height, width + overhang * 2, 1, BLACK); // the eave line
}

/** Board-and-batten wall: base colour with darker battens every `spacing` pixels. */
export function boardWall(layer: Layer, left: number, top: number, width: number, height: number, colour: string, batten: string, spacing = 4): void {
  layer.rect(left, top, width, height, colour);
  for (let x = left + 1; x < left + width; x += spacing) layer.rect(x, top, 1, height, batten);
}

/** A rubble-stone base or pillar: grey stones of random size, each with a black edge. */
export function stoneWall(layer: Layer, left: number, top: number, width: number, height: number, seed: number): void {
  const random = seededRandom(seed);
  layer.rect(left, top, width, height, BLACK); // the mortar lines
  const greys = ['#BBBBBB', '#CCCCCC', '#999999', '#DDDDDD'];
  for (let y = top; y < top + height; y += 4) {
    let x = left + (((y - top) / 4) % 2) * 2 - 2;
    while (x < left + width) {
      const stoneWidth = 3 + randomInt(random, 4);
      const x0 = Math.max(left, x);
      const x1 = Math.min(left + width, x + stoneWidth);
      if (x1 - x0 > 0) layer.rect(x0, y, x1 - x0, Math.min(3, top + height - y), greys[randomInt(random, greys.length)]);
      x += stoneWidth + 1;
    }
  }
}

/** A window: black frame, light blue glass (it glows warm at night), mullions and a white glint. */
export function windowPane(layer: Layer, left: number, top: number, width: number, height: number, panesAcross = 2, panesDown = 2): void {
  layer.rect(left, top, width, height, BLACK);
  layer.rect(left + 1, top + 1, width - 2, height - 2, '#99CCFF');
  for (let i = 1; i < panesAcross; i++) layer.rect(left + Math.round((width * i) / panesAcross), top + 1, 1, height - 2, BLACK);
  for (let j = 1; j < panesDown; j++) layer.rect(left + 1, top + Math.round((height * j) / panesDown), width - 2, 1, BLACK);
  layer.px(left + 2, top + 2, '#FFFFFF');
}

/** A door with a frame, two panels and a brass knob. */
export function door(layer: Layer, left: number, top: number, width: number, height: number, colour: string, glass: boolean): void {
  layer.rect(left, top, width, height, BLACK);
  layer.rect(left + 1, top + 1, width - 2, height - 1, colour);
  if (glass) windowPane(layer, left + 2, top + 2, width - 4, Math.floor(height / 2) - 2, 1, 2);
  else layer.rect(left + 2, top + 2, width - 4, Math.floor(height / 2) - 2, BLACK);
  layer.rect(left + 2, top + Math.floor(height / 2) + 2, width - 4, Math.floor(height / 2) - 4, BLACK);
  layer.rect(left + 3, top + Math.floor(height / 2) + 3, width - 6, Math.floor(height / 2) - 6, colour);
  layer.px(left + width - 3, top + Math.floor(height / 2), '#FFCC00');
}

/** A painted sign board: black edge, coloured field, capitals centred. */
export function signBoard(layer: Layer, centreX: number, top: number, text: string, field: string, ink: string): void {
  const width = textWidth(text) + 8;
  const left = Math.round(centreX - width / 2);
  layer.rect(left, top, width, 11, BLACK);
  layer.rect(left + 1, top + 1, width - 2, 9, field);
  drawText(layer, text, left + 4, top + 2, ink);
}

/** Round timber porch posts with a beam across the top. */
export function porch(layer: Layer, left: number, top: number, width: number, height: number, posts: number, colour: string): void {
  layer.rect(left, top, width, 3, colour);
  layer.rect(left, top + 3, width, 1, BLACK);
  for (let i = 0; i < posts; i++) {
    const x = Math.round(left + ((width - 3) * i) / (posts - 1));
    layer.rect(x, top + 3, 3, height - 3, colour);
    layer.rect(x + 3, top + 3, 1, height - 3, BLACK);
  }
}
