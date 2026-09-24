// The Condition and Effect vocabulary that src/data uses to describe what things need and do
// (contracts section 7), plus the two functions that interpret them.

import type { GameState, SimEvent, StatName } from './types';
import { changeStat } from './stats';
import { giveItem, takeItem, hasItem } from './inventory';
import { passPhases } from './time';
import { random } from './rng';
import { addTally } from './tally';
import { chaseEventPrefix, startChase } from './chaseStart';

export type Phase = 'morning' | 'afternoon' | 'evening' | 'night';

// Every field is optional; all fields that are present must hold.
export type Condition = {
  minSkill?: number;
  minDirtbag?: number;
  minKarma?: number;
  minMoney?: number;        // cents
  hasItem?: string;
  phase?: Phase[];
  flag?: string;
  notFlag?: string;
  gender?: 'm' | 'f';
};

// Numbers are deltas: { hunger: -30 } makes you 30 less hungry. Money is in cents.
export type Effect = {
  money?: number;
  hunger?: number;
  warmth?: number;
  hangover?: number;
  heat?: number;
  skill?: number;
  dirtbag?: number;
  karma?: number;
  give?: { item: string; n: number }[];
  take?: { item: string; n: number }[];
  phases?: number;          // time passes
  setFlag?: string;
  clearFlag?: string;
  event?: string;           // a named sim event; 'chase_<threat>' starts a chase
  chance?: ChanceEffect[];  // each entry is rolled on its own
  tally?: string;           // adds 1 to an end-screen counter, e.g. 'dumpster_dives'
};

// A random extra: with probability `p` (0 to 1) its `effect` runs too.
export type ChanceEffect = { p: number; effect: Effect };

// A missing condition always holds, so data can leave `when` out.
export function checkCondition(state: GameState, condition: Condition | undefined): boolean {
  if (condition === undefined) return true;
  const stats = state.stats;
  if (condition.minSkill !== undefined && stats.skill < condition.minSkill) return false;
  if (condition.minDirtbag !== undefined && stats.dirtbag < condition.minDirtbag) return false;
  if (condition.minKarma !== undefined && stats.karma < condition.minKarma) return false;
  if (condition.minMoney !== undefined && stats.money < condition.minMoney) return false;
  if (condition.hasItem !== undefined && !hasItem(state, condition.hasItem)) return false;
  if (condition.phase !== undefined && !condition.phase.includes(state.phase)) return false;
  if (condition.flag !== undefined && !state.flags[condition.flag]) return false;
  if (condition.notFlag !== undefined && state.flags[condition.notFlag]) return false;
  if (condition.gender !== undefined && state.player.gender !== condition.gender) return false;
  return true;
}

// The stat fields of an Effect, in the order they are applied.
const effectStats: StatName[] = [
  'money', 'hunger', 'warmth', 'hangover', 'heat', 'skill', 'dirtbag', 'karma',
];

// Changes `draft` in place and appends what happened to `events`. Only call it on a copy of the
// state (apply() makes that copy), so the state the caller holds never changes.
export function applyEffect(draft: GameState, effect: Effect, events: SimEvent[]): void {
  for (const stat of effectStats) {
    const delta = effect[stat];
    if (delta !== undefined && delta !== 0) changeStat(draft, stat, delta, events);
  }
  for (const gift of effect.give ?? []) giveItem(draft, gift.item, gift.n, events);
  for (const taken of effect.take ?? []) takeItem(draft, taken.item, taken.n, events);
  if (effect.setFlag !== undefined) {
    draft.flags[effect.setFlag] = true;
    events.push({ type: 'flag_set', flag: effect.setFlag });
  }
  if (effect.clearFlag !== undefined) {
    delete draft.flags[effect.clearFlag];
    events.push({ type: 'flag_cleared', flag: effect.clearFlag });
  }
  if (effect.tally !== undefined) addTally(draft, effect.tally, 1);
  // Each chance entry is rolled on its own, in order, with the seeded RNG.
  for (const entry of effect.chance ?? []) {
    if (random(draft) < entry.p) applyEffect(draft, entry.effect, events);
  }
  if (effect.event !== undefined) {
    if (effect.event.startsWith(chaseEventPrefix)) {
      startChase(draft, effect.event.slice(chaseEventPrefix.length), events);
    } else {
      events.push({ type: 'named', name: effect.event });
    }
  }
  // Time passes last, so the night that follows sees the new stats.
  if (effect.phases !== undefined && effect.phases > 0) {
    passPhases(draft, effect.phases, events);
  }
}
