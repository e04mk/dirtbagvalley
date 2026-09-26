// Small made-up walls and partners for the wall tests, so the tests don't change when content
// tunes the real walls in src/data/walls.ts.

import type { Npc, Wall } from '../data/schema';

export const testWall: Wall = {
  id: 'test_wall',
  name: 'Test Wall',
  grade: 'V 5.9 C1',
  days: 2,
  minSkill: 10,
  multiplier: 2,
  startLocation: 'el_cap_meadow',
  approachPhases: 0,
  summitText: 'summit_test',
  bailText: 'bail_test',
  needs: [
    { label: 'Haul bag', item: 'haul_bag' },
    { label: 'Wall food', item: 'wall_food', count: 4 },
    { label: 'Water', item: 'water_jug', count: 4 },
  ],
  pitches: [
    { n: 1, grade: '5.7', crux: false, difficulty: 10, ledge: 'none' },
    { n: 2, grade: '5.9', crux: true, difficulty: 20, ledge: 'bivy', cruxParams: { moves: 8, pumpRate: 1, gearSpacing: 2 } },
    { n: 3, grade: '5.8', crux: false, difficulty: 15, ledge: 'none' },
    { n: 4, grade: '5.6', crux: false, difficulty: 5, ledge: 'none' },
  ],
};

// A top-partner-only wall with a walk-in that costs water.
export const topWall: Wall = {
  ...testWall,
  id: 'top_wall',
  startLocation: 'curry_village',
  approachPhases: 1,
  approachWater: 2,
  topPartnerOnly: true,
  needs: [],
};

function partnerNpc(id: string, partner: NonNullable<Npc['partner']>): Npc {
  return { id, name: id, sprite: 'npc_test', origin: 'test', voice: 'test', barks: [], dialogue: 'test', partner };
}

// A normal partner and a top one who brings a portaledge, saves a day and makes you haul.
export const testPartners: Npc[] = [
  partnerNpc('normal_partner', {
    unlock: {}, demand: {}, demandText: '', quirk: '', tier: 'normal', wallBonus: 0,
  }),
  partnerNpc('top_partner', {
    unlock: {}, demand: { hunger: 10 }, demandText: '', quirk: '', tier: 'top', wallBonus: 0.1,
    wallCovers: ['portaledge'], wallDaysSaved: 1,
  }),
];
