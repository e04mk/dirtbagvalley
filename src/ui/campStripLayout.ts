// The layers of the camp strip, bottom to top (artist's stacking order). Each is a full 320x56
// picture with the thing already in place, so they simply stack; each shows only when it should.

import type { GameState } from '../sim';
import { area } from '../data';
import { wearsHeadlamp } from './headlamp';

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

// The gear pile grows in stages (strip_gear_0 to _4) with each kind of big-wall gear you own,
// in any order: bought, borrowed or found. Only one stage is drawn, the pile at its size now.
const GEAR_KINDS: string[][] = [
  ['rope', 'harness', 'belay_device'],
  ['small_rack', 'cams', 'double_rack'],
  ['haul_bag', 'aiders', 'ascenders'],
  ['portaledge', 'storm_fly', 'water_jug'],
];

export function gearStage(state: GameState): number {
  return GEAR_KINDS.filter(kind => kind.some(itemId => owns(state, itemId))).length;
}

// Your paid site (not hiding in the boulders or staying at the YOSAR site).
function atOwnSite(state: GameState): boolean {
  return state.camp === area.campLocation;
}

// Which raiders came by on which day, so the strip can show the damage (a torn tent, an
// unzipped pack) for the rest of that day. Presentation only; the sim has done the rest.
const raidDays = new Map<string, number>();

export function noteRaid(by: string, day: number): void {
  raidDays.set(by, day);
}

function raidedToday(state: GameState, by: string): boolean {
  return raidDays.get(by) === state.day;
}

const BEDDING_BEST_FIRST = ['sleeping_bag', 'cheapo_bag', 'wool_blanket'];

function bedding(state: GameState): string | null {
  return BEDDING_BEST_FIRST.find(itemId => owns(state, itemId)) ?? null;
}

// Filled in by setFoodIds() from the item data, so this file needs no data import.
let FOOD_IDS = new Set<string>();
export function setFoodIds(ids: string[]): void {
  FOOD_IDS = new Set(ids);
}

export const STRIP_LAYERS: StripLayer[] = [
  { id: 'strip_ground', visible: () => true },
  // One bedding piece, the best you own: sleeping bag, then cheapo bag, then blanket.
  { id: 'strip_sleeping_bag', visible: state => bedding(state) === 'sleeping_bag' },
  { id: 'strip_cheapo_bag', visible: state => bedding(state) === 'cheapo_bag' },
  { id: 'strip_wool_blanket', visible: state => bedding(state) === 'wool_blanket' },
  // Your tent at your own site (torn after a bear came by today); hiding out, the boulders or
  // the YOSAR tent stand in its place.
  { id: 'strip_tent', visible: state => atOwnSite(state) && owns(state, 'tent') && !raidedToday(state, 'bear') },
  { id: 'strip_tent_torn', visible: state => atOwnSite(state) && owns(state, 'tent') && raidedToday(state, 'bear') },
  { id: 'strip_camp4_boulders', visible: state => state.camp === 'camp4_boulders' },
  { id: 'strip_yosar_site', visible: state => state.camp === 'yosar_site' },
  // No bear box when you're hiding in the boulders.
  { id: 'strip_bearbox', visible: state => state.camp !== 'camp4_boulders' },
  { id: 'strip_backpack', visible: state => owns(state, 'backpack') && !raidedToday(state, 'raven') },
  { id: 'strip_pack_open', visible: state => owns(state, 'backpack') && raidedToday(state, 'raven') },
  // Food you carry sits out in the snack bag, where raiders can get it.
  { id: 'strip_snackbag', visible: carriesFood },
  // By day the headlamp lies in camp; in the evening and at night you wear it.
  { id: 'strip_headlamp', visible: state => owns(state, 'headlamp') && !wearsHeadlamp(state) },
  { id: 'strip_firepit', visible: () => true },
  { id: 'strip_fire', anim: 'burn', visible: () => true },
  ...[0, 1, 2, 3, 4].map((stage): StripLayer => ({ id: `strip_gear_${stage}`, visible: state => gearStage(state) === stage })),
];
