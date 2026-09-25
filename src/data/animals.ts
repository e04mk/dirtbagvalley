// Animals that make their noise when they are near you (TASK 3.13). Bear, raven, coyote, chipmunk.
// hearRange is in pixels; cooldown is seconds between calls.

import type { Animal } from './schema';

export const animals: Animal[] = [
  { id: 'bear', sprite: 'animal_bear', call: 'bear_huff', hearRange: 230, cooldown: [4, 8] },
  { id: 'raven', sprite: 'animal_raven', call: 'raven_croak', hearRange: 160, cooldown: [6, 12] },
  { id: 'coyote', sprite: 'animal_coyote', call: 'coyote_yip', hearRange: 230, cooldown: [5, 10] },
  { id: 'chipmunk', sprite: 'animal_chipmunk', call: 'chipmunk_chatter', hearRange: 90, cooldown: [4, 8] },
];
