// The layers of the camp strip, bottom to top (artist's stacking order). Each is a full 320x56
// picture with the thing already in place, so they simply stack; each shows only when it should.

import type { GameState } from '../sim';

export type StripLayer = {
  id: string;                               // GfxId from the artist's manifest
  anim?: string;                            // a looping animation, e.g. the fire burning
  visible: (state: GameState) => boolean;
};

function owns(state: GameState, itemId: string): boolean {
  return (state.items[itemId] ?? 0) > 0;
}

function carriesFood(state: GameState): boolean {
  return Object.keys(state.items).some(id => FOOD_IDS.has(id) && owns(state, id));
}

// The gear pile grows in stages as you collect what a big wall needs (strip_gear_0 to _4).
// Only the highest stage you have reached is drawn.
const GEAR_STAGES: string[][] = [
  [],
  ['rope'],
  ['rope', 'rack'],
  ['rope', 'rack', 'haul_bag'],
  ['rope', 'rack', 'haul_bag', 'portaledge', 'water_jug'],
];

export function gearStage(state: GameState): number {
  let stage = 0;
  GEAR_STAGES.forEach((needed, i) => {
    if (needed.every(itemId => owns(state, itemId))) stage = i;
  });
  return stage;
}

// Filled in by setFoodIds() from the item data, so this file needs no data import.
let FOOD_IDS = new Set<string>();
export function setFoodIds(ids: string[]): void {
  FOOD_IDS = new Set(ids);
}

export const STRIP_LAYERS: StripLayer[] = [
  { id: 'strip_ground', visible: () => true },
  { id: 'strip_sleeping_bag', visible: state => owns(state, 'sleeping_bag') },
  { id: 'strip_cheapo_bag', visible: state => owns(state, 'cheapo_bag') && !owns(state, 'sleeping_bag') },
  { id: 'strip_tent', visible: state => owns(state, 'tent') },
  { id: 'strip_bearbox', visible: () => true },
  // Food you carry sits out in the snack bag, where raiders can get it.
  { id: 'strip_snackbag', visible: carriesFood },
  { id: 'strip_firepit', visible: () => true },
  { id: 'strip_fire', anim: 'burn', visible: () => true },
  ...GEAR_STAGES.map((_, stage): StripLayer => ({ id: `strip_gear_${stage}`, visible: state => gearStage(state) === stage })),
];
