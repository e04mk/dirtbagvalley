// The 6x8 pixel font: the artist's font.png/font.json if they exist, otherwise a stand-in
// generated at startup. Each text colour gets its own recoloured copy of the sheet.

import Phaser from 'phaser';
import { colorToHex } from './colors';

export const CHAR_WIDTH = 6;
export const CHAR_HEIGHT = 8;

// The layout of font.png, as described in font.json.
export type FontSheet = {
  cellW: number;
  cellH: number;
  columns: number;
  chars: string;
};

const BASE_KEY = 'font_base';
const FALLBACK_CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + 'åäöÅÄÖ';

let sheet: FontSheet = { cellW: CHAR_WIDTH, cellH: CHAR_HEIGHT, columns: 16, chars: FALLBACK_CHARS };
let usingFallback = true;

// Called by BootScene once loading is done: use the artist's sheet if it loaded.
export function prepareFont(scene: Phaser.Scene, loadedSheet: FontSheet | null): void {
  if (loadedSheet && scene.textures.exists(BASE_KEY)) {
    sheet = loadedSheet;
    usingFallback = false;
  } else {
    drawFallbackSheet(scene);
  }
}

export function isFallbackFont(): boolean {
  return usingFallback;
}

// A temporary font: the browser's monospace, cut to 1-bit so no in-between colours appear.
function drawFallbackSheet(scene: Phaser.Scene): void {
  const rows = Math.ceil(sheet.chars.length / sheet.columns);
  const canvas = document.createElement('canvas');
  canvas.width = sheet.columns * sheet.cellW;
  canvas.height = rows * sheet.cellH;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.font = '8px monospace';
  context.textBaseline = 'top';
  context.fillStyle = '#ffffff';
  [...sheet.chars].forEach((char, i) => {
    const x = (i % sheet.columns) * sheet.cellW;
    const y = Math.floor(i / sheet.columns) * sheet.cellH;
    context.fillText(char.toUpperCase(), x, y);
  });
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < image.data.length; i += 4) {
    const on = image.data[i] >= 110;
    image.data[i - 3] = 255; image.data[i - 2] = 255; image.data[i - 1] = 255;
    image.data[i] = on ? 255 : 0;
  }
  context.putImageData(image, 0, 0);
  if (scene.textures.exists(BASE_KEY)) scene.textures.remove(BASE_KEY);
  scene.textures.addCanvas(BASE_KEY, canvas);
}

// Makes (once) a copy of the font sheet in one colour, registered as a bitmap font.
function fontKeyFor(scene: Phaser.Scene, color: number): string {
  const key = 'font_' + colorToHex(color).slice(1);
  if (scene.cache.bitmapFont.exists(key)) return key;
  // A colour made before the sheet has loaded would be cached broken for the whole game.
  if (!scene.textures.exists(BASE_KEY)) throw new Error('Text drawn before the font was loaded');

  const source = scene.textures.get(BASE_KEY).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(source, 0, 0);
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    const on = image.data[i + 3] >= 128;
    image.data[i] = (color >> 16) & 0xff;
    image.data[i + 1] = (color >> 8) & 0xff;
    image.data[i + 2] = color & 0xff;
    image.data[i + 3] = on ? 255 : 0;
  }
  context.putImageData(image, 0, 0);
  scene.textures.addCanvas(key, canvas);

  const fontData = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: key,
    width: sheet.cellW,
    height: sheet.cellH,
    chars: sheet.chars,
    charsPerRow: sheet.columns,
    'spacing.x': 0,
    'spacing.y': 0,
    'offset.x': 0,
    'offset.y': 0,
    lineSpacing: 0,
  });
  scene.cache.bitmapFont.add(key, fontData);
  return key;
}

// The one way the engine puts text on screen.
export function addText(scene: Phaser.Scene, x: number, y: number, text: string, color: number): Phaser.GameObjects.BitmapText {
  // The fallback sheet only has upper-case shapes drawn in the lower-case cells too.
  return scene.add.bitmapText(Math.round(x), Math.round(y), fontKeyFor(scene, color), text);
}

// Draws text straight onto a canvas, for textures built at startup (like placeholder boxes).
export function drawTextOnCanvas(scene: Phaser.Scene, context: CanvasRenderingContext2D, text: string, x: number, y: number, color: number): void {
  const source = scene.textures.get(fontKeyFor(scene, color)).getSourceImage() as HTMLCanvasElement;
  [...text].forEach((char, i) => {
    const cell = sheet.chars.indexOf(char);
    if (cell < 0) return;
    const sourceX = (cell % sheet.columns) * sheet.cellW;
    const sourceY = Math.floor(cell / sheet.columns) * sheet.cellH;
    context.drawImage(source, sourceX, sourceY, sheet.cellW, sheet.cellH, x + i * sheet.cellW, y, sheet.cellW, sheet.cellH);
  });
}

export function setTextColor(scene: Phaser.Scene, label: Phaser.GameObjects.BitmapText, color: number): void {
  label.setFont(fontKeyFor(scene, color));
}

export function textWidth(text: string): number {
  return text.length * sheet.cellW;
}

export const FONT_BASE_KEY = BASE_KEY;
