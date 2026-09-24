// What chases you (TASK 3.5). The chase event is 'chase_<id>'; the engine runs the chase with
// these numbers and the sim applies the outcome. M1 has only the bear.

import type { Threat } from './schema';

export const threats: Threat[] = [
  {
    // Set off by dumpster diving at dusk and at night.
    id: 'bear',
    animal: 'bear',
    difficulty: 0.6,
    length: 640, // two screens of running
    startText: 'Bear! BEAR! Drop the food or run!',
    escapeText: 'You made it. The bear is eating a burrito\nfrom 1993 instead of you.',
    caughtText: 'The bear sits on you, eats all your food,\nand leaves. It did not even say thanks.',
    escapeEffect: { dirtbag: 3, karma: 0 },
    caughtEffect: { dirtbag: 1, karma: 0, warmth: -20, phases: 1 }, // you lie in the dirt a while
    caughtLosesFood: true,
  },
];
