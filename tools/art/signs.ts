// Location name signs: the place name in pixel script, in a white box with a black border,
// like the remake's "Nilen" and "Domkyrkan" signs. Names come from src/data/strings.ts (loc_<id>).
import { Layer } from './layer';
import { drawScript, scriptInkRows } from './fonts';
import { saveGfx } from './output';
import { strings } from '../../src/data/strings';

const PADDING_X = 6;
const PADDING_Y = 4;

export function makeSign(name: string): Layer {
  const ink = scriptInkRows(name);
  const measure = new Layer(400, 40);
  const { width } = drawScript(measure, name, 0, 0, '#000000', true);
  const inkHeight = ink.last - ink.first + 1;
  const sign = new Layer(width + PADDING_X * 2, inkHeight + PADDING_Y * 2 + 2);
  sign.rect(0, 0, sign.width, sign.height, '#000000');
  sign.rect(1, 1, sign.width - 2, sign.height - 2, '#FFFFFF');
  drawScript(sign, name, PADDING_X, PADDING_Y + 1 - ink.first, '#000000', true);
  return sign;
}

/** One sign for every location name in the strings file. */
export function buildSigns(): void {
  for (const [key, name] of Object.entries(strings)) {
    if (!key.startsWith('loc_')) continue;
    saveGfx(`sign_${key.slice(4)}`, [makeSign(name)]);
  }
}
