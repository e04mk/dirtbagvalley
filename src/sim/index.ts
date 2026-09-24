// The sim's public API (contracts section 1). The engine, tests and the balance bot only import
// from this file.

import type { Action, EndCause, GameState, SimEvent } from './types';
import { rngStateFromSeed, chance, pick } from './rng';
import { runAction } from './actions';
import { checkBody } from './time';
import { swedishNamesFemale, swedishNamesMale } from './names';
import * as tuning from './tuning';

export { availableActions } from './actions';
export { score } from './score';
export { checkCondition } from './effects';
export type * from './types';
export type { Condition, Effect, Phase } from './effects';

// A fresh run: 1 September, morning, in Camp 4 with $3.50 and the start kit.
export function newRun(seed: number): GameState {
  const state: GameState = {
    seed,
    rng: rngStateFromSeed(seed),
    player: { name: '', gender: 'm' },
    day: 1,
    phase: 'morning',
    stats: {
      money: tuning.startMoney,
      skill: tuning.startSkill,
      hunger: tuning.startHunger,
      warmth: tuning.startWarmth,
      hangover: 0,
      heat: 0,
      dirtbag: 0,
      karma: 0,
    },
    items: {},
    flags: {},
    location: tuning.startLocation,
    tally: {},
    collapses: 0,
    fines: 0,
    climb: { wallId: null, multiplier: 0, pitchesClimbed: 0, summited: false },
    over: null,
  };
  // Gender and name come from the seeded RNG, so a seed always gives the same climber.
  state.player.gender = chance(state, 0.5) ? 'f' : 'm';
  state.player.name = pick(state, state.player.gender === 'f' ? swedishNamesFemale : swedishNamesMale);
  for (const kit of tuning.startKit) state.items[kit.item] = kit.n;
  return state;
}

// Pure: returns a new state and what happened. The old state is never changed.
export function apply(state: GameState, action: Action): { state: GameState; events: SimEvent[] } {
  const events: SimEvent[] = [];
  if (state.over !== null) {
    events.push({ type: 'rejected', reason: 'run_over' });
    return { state, events };
  }
  // One deep copy up front; everything below changes the copy (the "draft").
  const draft = structuredClone(state);
  runAction(draft, action, events);
  checkBody(draft, events);
  return { state: draft, events };
}

export function isOver(state: GameState): EndCause | null {
  return state.over;
}
