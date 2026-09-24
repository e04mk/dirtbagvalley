// The contact sheet: every built image on one light grey page with its id, at 1× and 3×,
// so the artist can check the whole set by eye in one look.
import { Layer } from './layer';
import { builtImages, sheetOf } from './output';
import { drawText } from './fonts';
import { palette } from './palette';
import { writeIndexedPng } from './png';

const PAGE_WIDTH = 660;
const GAP = 6;

function scaleUp(layer: Layer, factor: number): Layer {
  const big = new Layer(layer.width * factor, layer.height * factor);
  layer.forEachFilled((x, y, value) => big.rect(x * factor, y * factor, factor, factor, value));
  return big;
}

function save(path: string, page: Layer): void {
  const background = palette().colors.indexOf('#BBBBBB');
  const indices = new Uint8Array(page.pixels.length);
  page.pixels.forEach((value, i) => { indices[i] = value < 0 ? background : value; });
  writeIndexedPng(path, page.width, page.height, indices, palette().colors, null);
}

export function writeContactSheet(pathWithoutExtension: string): void {
  // Lay the images out in rows, left to right, wrapping at the page width.
  const placed: { image: Layer; id: string; x: number; y: number }[] = [];
  let x = GAP;
  let y = GAP;
  let rowHeight = 0;
  for (const { id, frames } of builtImages) {
    const image = sheetOf(frames);
    const width = Math.max(image.width, id.length * 6);
    if (x + width > PAGE_WIDTH && x > GAP) { x = GAP; y += rowHeight + GAP; rowHeight = 0; }
    placed.push({ image, id, x, y });
    x += width + GAP;
    rowHeight = Math.max(rowHeight, image.height + 10);
  }
  const page = new Layer(PAGE_WIDTH, y + rowHeight + GAP);
  for (const item of placed) {
    drawText(page, item.id, item.x, item.y, '#000000');
    page.blit(item.image, item.x, item.y + 9);
  }
  save(`${pathWithoutExtension}.png`, page);
  save(`${pathWithoutExtension}-3x.png`, scaleUp(page, 3));
  console.log(`contact sheet: ${pathWithoutExtension}.png and -3x.png`);
}
