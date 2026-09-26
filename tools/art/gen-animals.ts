// One-off helper: draws the animals and writes them as .px text sprites in art/sprites/.
// The .px files are the source after that; rerunning this OVERWRITES hand edits.
// Usage: npx tsx tools/art/gen-animals.ts
import { writeFileSync } from 'node:fs';
import type { Layer } from './layer';
import { formatPx, type PxSprite } from './px';
import { palette } from './palette';
import { drawBear, BEAR_IDLE, BEAR_WALK, BEAR_RUN, BEAR_RUMMAGE } from './animals/bear';
import { drawRaven, drawChipmunk, drawNibblingChipmunk, RAVEN_IDLE, RAVEN_HOP, RAVEN_FLY, RAVEN_PECK, RAVEN_UNZIP } from './animals/small';
import { drawCoyote, COYOTE_IDLE, COYOTE_WALK, COYOTE_RUN, COYOTE_HOWL } from './animals/coyote';

const LEGEND: Record<string, string> = {
  '#000000': 'k', '#663300': 'f', '#330000': 'd', '#CC9966': 'm', '#222222': 'r', '#555555': 'g',
  '#333333': 'b', '#FFFFFF': 'w', '#996633': 'c', '#999966': 'y', '#666633': 'o', '#CCCC99': 'p',
};

function write(id: string, frames: Layer[], anims: PxSprite['anims'], lines: string[]): void {
  const comments = [...lines, 'Faces right; the bottom row is where the feet stand. Started by tools/art/gen-animals.ts.'];
  writeFileSync(`art/sprites/${id}.px`, formatPx(frames, LEGEND, anims, comments, palette().colors));
  console.log(`wrote art/sprites/${id}.px (${frames.length} frames)`);
}

write('animal_bear', [...BEAR_IDLE, ...BEAR_WALK, ...BEAR_RUN, ...BEAR_RUMMAGE].map(drawBear), {
  idle: { fps: 2, frames: [0, 1] },
  walk: { fps: 6, frames: [2, 3, 4, 5] },
  run: { fps: 10, frames: [6, 7, 8, 9] },
  rummage: { fps: 3, frames: [10, 11] },
}, ['animal_bear: a black bear, big, brown-black and clumsy.', 'Frames: 0-1 idle, 2-5 walk, 6-9 run (gallop, for the chase), 10-11 rummage.']);

write('animal_raven', [...RAVEN_IDLE, ...RAVEN_HOP, ...RAVEN_FLY, ...RAVEN_PECK, ...RAVEN_UNZIP].map(drawRaven), {
  idle: { fps: 2, frames: [0, 1] },
  walk: { fps: 6, frames: [2, 3] },
  fly: { fps: 10, frames: [4, 5, 6, 7] },
  peck: { fps: 4, frames: [8, 9, 8, 8] },
  unzip: { fps: 5, frames: [10, 11, 10, 11, 10, 10] },
}, ['animal_raven: the camp raven.', 'Frames: 0-1 idle (head cock), 2-3 walk (hop), 4-7 fly (a full up-tuck-down-tuck wingbeat, for the fly-off), 8-9 peck, 10-11 unzip (tugging a zip).']);

write('animal_chipmunk', [drawChipmunk(0, true), drawChipmunk(0, false), drawChipmunk(0, true), drawChipmunk(1, true), drawNibblingChipmunk(false), drawNibblingChipmunk(true)], {
  idle: { fps: 3, frames: [0, 1] },
  walk: { fps: 10, frames: [2, 3] },
  nibble: { fps: 6, frames: [4, 5] },
}, ['animal_chipmunk: the granola thief.', 'Frames: 0-1 idle (tail flick), 2-3 run, 4-5 nibble (sitting up, eating your granola).']);

write('animal_coyote', [...COYOTE_IDLE, ...COYOTE_WALK, ...COYOTE_RUN, ...COYOTE_HOWL].map(drawCoyote), {
  idle: { fps: 2, frames: [0, 1] },
  walk: { fps: 7, frames: [2, 3, 4, 5] },
  run: { fps: 12, frames: [6, 7, 8, 9] },
  howl: { fps: 1, frames: [10] },
}, ['animal_coyote: the meadow coyote, lean and grey-brown.', 'Frames: 0-1 idle (sniff), 2-5 walk (trot), 6-9 run (for the chase), 10 howl.']);
