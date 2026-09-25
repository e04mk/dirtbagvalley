// What chases you (TASK 3.5). The chase event is 'chase_<id>'; the engine runs the chase with
// these numbers and the sim applies the outcome. The bear, the rangers and the coyote.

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
  {
    // Dawn sweeps of Camp 4 (the sim rolls them from heat and unsettled nights).
    id: 'ranger',
    sprite: 'npc_ranger',
    background: 'chase_camp4',
    obstacles: ['chase_guyline', 'chase_firering'],
    difficulty: 0.55,
    length: 480, // run for the boulders
    startText: 'RANGER! Flashlight in the tent! Run!',
    escapeText: 'You made it into the talus. The ranger\nwrites down your tent colour instead.',
    caughtText: 'A $25 citation for illegal camping.\nThe ranger says it nicely. That is worse.',
    escapeEffect: { dirtbag: 3, karma: 0, heat: 3 },
    caughtEffect: { heat: 12, fine: 2500, dirtbag: 0, karma: 0 },
  },
  {
    // At night in El Cap Meadow and on the walk home late. Mostly after your snacks.
    id: 'coyote',
    animal: 'coyote',
    background: 'chase_meadow',
    obstacles: ['chase_fence', 'chase_rock'],
    difficulty: 0.35,
    length: 320,
    startText: 'Yips in the dark. A coyote wants your food!',
    escapeText: 'You shoo it off. It trots away, offended.',
    caughtText: 'The coyote grabs a snack and is gone.\nTypical.',
    escapeEffect: { dirtbag: 1, karma: 0 },
    caughtStealsFood: 1,
  },
];
