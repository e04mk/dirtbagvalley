// Turns every art/sprites/<id>.px text sprite into public/assets/gfx/<id>.png with its animations.
import { readdirSync } from 'node:fs';
import { parsePx } from './px';
import { saveGfx } from './output';

export function buildSprites(): void {
  for (const file of readdirSync('art/sprites').filter((name) => name.endsWith('.px')).sort()) {
    const sprite = parsePx(`art/sprites/${file}`);
    const anims = Object.keys(sprite.anims).length > 0 ? sprite.anims : undefined;
    saveGfx(file.replace(/\.px$/, ''), sprite.frames, { anims });
  }
}
