// Builds the world backgrounds: each art/bg/<location>.ts script draws its screens (320×176: 8
// rows of sky/scenery above the ground, which sits at y 158), hand-pixelled .px overlays go on
// top, then the night version is made by palette remap plus stars.
import { readdirSync } from 'node:fs';
import { Layer, EMPTY } from './layer';
import { colourIndex, cycleIndices, nightIndex } from './palette';
import { parsePx } from './px';
import { seededRandom, randomInt } from './random';
import { saveGfx, countColours } from './output';

export const WORLD_WIDTH = 320;
export const WORLD_HEIGHT = 176;

// Ordered dither thresholds: patterns look drawn rather than noisy.
const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** What a background script draws on: `far` for sky and rock, `near` for trees, props and ground. */
export type Scene = { far: Layer; near: Layer };

/** A light at night: a dithered ring of glow colour on whatever is around it. */
export type NightGlow = { x: number; y: number; radius: number };

export type BackgroundScript = {
  location: string;
  sky: string;
  screens: ((scene: Scene) => void)[];
  /** Per screen: lights that glow at night (campfires, lanterns). */
  nightGlows?: NightGlow[][];
};

function renderDay(script: BackgroundScript, screen: number): Layer {
  const scene: Scene = { far: new Layer(WORLD_WIDTH, WORLD_HEIGHT), near: new Layer(WORLD_WIDTH, WORLD_HEIGHT) };
  script.screens[screen](scene);
  const image = new Layer(WORLD_WIDTH, WORLD_HEIGHT);
  image.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT, script.sky);
  image.blit(scene.far, 0, 0);
  image.blit(scene.near, 0, 0);
  // Hand-pixelled detail: art/bg/<location>_<screen>_<anything>.px, placed with its `at` line.
  const prefix = `${script.location}_${screen}_`;
  const overlays = readdirSync('art/bg').filter((file) => file.startsWith(prefix) && file.endsWith('.px')).sort();
  for (const file of overlays) {
    const overlay = parsePx(`art/bg/${file}`);
    if (!overlay.at) throw new Error(`art/bg/${file} needs an 'at x y' line`);
    image.blit(overlay.frames[0], overlay.at[0], overlay.at[1]);
  }
  return image;
}

/** The same drawing under moonlight: every colour remapped, then stars in the open sky and fire glow. */
export function makeNight(day: Layer, seed: number, glows: NightGlow[], skyColour: string): Layer {
  const night = new Layer(day.width, day.height);
  day.forEachFilled((x, y, value) => night.px(x, y, nightIndex(value)));

  const daySky = colourIndex(skyColour);
  const twinkle = cycleIndices('stars');
  const white = colourIndex('#FFFFFF');
  const random = seededRandom(seed);
  for (let i = 0; i < 70; i++) {
    const x = randomInt(random, day.width);
    const y = randomInt(random, Math.floor(day.height * 0.5));
    // Stars only where the day picture shows sky: dark roofs can remap to the night sky's colour too.
    if (day.get(x, y) !== daySky) continue;
    // Most stars are steady; a few use the cycling colours so they twinkle.
    night.px(x, y, random() < 0.6 ? white : twinkle[randomInt(random, twinkle.length)]);
  }

  // Firelight: a flat oval of sparse ordered dither, strongest at the fire, on whatever is around it.
  const glow = cycleIndices('glow');
  for (const light of glows) {
    const radiusY = Math.round(light.radius * 0.55);
    for (let dy = -radiusY; dy <= radiusY; dy++) {
      for (let dx = -light.radius; dx <= light.radius; dx++) {
        const distance = Math.sqrt((dx / light.radius) ** 2 + (dy / radiusY) ** 2);
        const x = light.x + dx;
        const y = light.y + dy;
        if (distance > 1 || night.get(x, y) === EMPTY) continue;
        const threshold = BAYER_4X4[(y & 3) * 4 + (x & 3)] / 16;
        if (threshold < Math.pow(1 - distance, 1.6) * 0.55) night.px(x, y, glow[(x * 3 + y) % glow.length]);
      }
    }
  }
  return night;
}

export async function buildBackgrounds(onlyLocation?: string): Promise<void> {
  const scripts = readdirSync('art/bg').filter((file) => file.endsWith('.ts'));
  for (const file of scripts) {
    const module = (await import(`../../art/bg/${file}`)) as { background: BackgroundScript };
    const script = module.background;
    if (onlyLocation && script.location !== onlyLocation) continue;
    script.screens.forEach((_, screen) => {
      const id = `bg_${script.location}_${screen}`;
      const day = renderDay(script, screen);
      saveGfx(id, [day], { opaque: true });
      const glows = script.nightGlows?.[screen] ?? [];
      const night = makeNight(day, 1000 + screen, glows, script.sky);
      saveGfx(`${id}_night`, [night], { opaque: true });
      console.log(`  ${id}: ${countColours(day)} colours by day, ${countColours(night)} at night`);
    });
  }
}
