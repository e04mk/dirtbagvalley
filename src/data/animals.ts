// Animals that make their noise when they are near you (TASK 3.13). M1: the bear and the raven.
// hearRange is in pixels; cooldown is seconds between calls.

import type { Animal } from './schema';

export const animals: Animal[] = [
  { id: 'bear', sprite: 'animal_bear', call: 'bear_huff', hearRange: 230, cooldown: [4, 8] },
  { id: 'raven', sprite: 'animal_raven', call: 'raven_croak', hearRange: 160, cooldown: [6, 12] },
];
