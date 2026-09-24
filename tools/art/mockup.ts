// A full 320×240 mock screen built from the finished pieces (background, sign, climber, fire,
// a stand-in status bar, the camp strip), so the art can be judged the way the player will see it.
import { Layer } from './layer';
import { builtImages } from './output';
import { drawText } from './fonts';
import { palette, nightIndex } from './palette';
import { writeIndexedPng } from './png';

function image(id: string, frame = 0): Layer {
  const found = builtImages.find((built) => built.id === id);
  if (!found) throw new Error(`mockup needs ${id}`);
  return found.frames[frame];
}

function remapToNight(layer: Layer): Layer {
  const night = new Layer(layer.width, layer.height);
  layer.forEachFilled((x, y, value) => night.px(x, y, nightIndex(value)));
  return night;
}

export function composeMockup(screen: number, night: boolean): Layer {
  const page = new Layer(320, 240);
  const suffix = night ? '_night' : '';
  page.blit(image(`bg_camp4_${screen}${suffix}`), 0, 0);
  const sign = image('sign_camp4');
  page.blit(sign, 320 - sign.width - 6, 5);
  if (screen === 0) page.blit(image('fx_campfire', 1), 189 - 6, 150 - 14 + 1);
  // Climbers stand with their soles on the row above the ground line (y 149).
  const man = image('climber_m', 3);
  const woman = image('climber_f', 0);
  page.blit(night ? remapToNight(man) : man, 150 - 12, 150 - man.height);
  page.blit(night ? remapToNight(woman) : woman, 236 - 12, 150 - woman.height, true);

  // A stand-in status bar (the engine draws the real one).
  page.rect(0, 168, 320, 16, '#DDDDDD');
  page.rect(0, 168, 320, 1, '#000000');
  drawText(page, '$3.50  SKILL 8  FOOD 45  WARMTH 40', 3, 169, '#000000');
  drawText(page, '[<][>] WALK  [E] TALK', 3, 177, '#CC0000');

  const strip = new Layer(320, 56);
  for (const id of ['strip_ground', 'strip_tent', 'strip_bearbox', 'strip_firepit']) strip.blit(image(id), 0, 0);
  strip.blit(image('strip_fire', 2), 0, 0);
  strip.blit(image('climber_f', 0), 190, 46 - 42);
  page.blit(night ? remapToNight(strip) : strip, 0, 184);
  return page;
}

export function writeMockup(path: string, screen: number, night: boolean, scale: number): void {
  const page = composeMockup(screen, night);
  const width = page.width * scale;
  const height = page.height * scale;
  const indices = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) indices[y * width + x] = Math.max(0, page.get(Math.floor(x / scale), Math.floor(y / scale)));
  }
  writeIndexedPng(path, width, height, indices, palette().colors, null);
}
