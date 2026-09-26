// The sim's public API (contracts section 1). The engine, tests and the balance bot only import
// from this file.

import type { Action, EndCause, GameState, SimEvent } from './types';
import { rngStateFromSeed, chance, pick } from './rng';
import { runAction } from './actions';
import { checkBody } from './time';
import { currentArea, swedishNamesFemale, swedishNamesMale } from './lookup';
import { rollWeather } from './weather';
import { tune, type TuningOverrides } from './tuning';

export { availableActions } from './hotspots';
export { score } from './score';
export { checkCondition } from './effects';
export { campLocationOf } from './lookup';
export { wallChecklist, whyCantStartWall } from './wallRules';
export { pitchChance } from './wallPitch';
export type * from './types';
export type { ChanceEffect, Condition, Effect, Phase } from './effects';

// A fresh run: the area's first morning, start location, money and kit (Yosemite: Camp 4, $3.50).
// `tuning` overrides balance numbers for this run only (used by the balance bot).
export function newRun(seed: number, tuningOverrides: TuningOverrides = {}): GameState {
  const area = currentArea();
  const tuning = tune({ tuning: tuningOverrides });
  const state: GameState = {
    seed,
    rng: rngStateFromSeed(seed),
    player: { name: '', gender: 'm' },
    day: 1,
    phase: 'morning',
    stats: {
      money: area.startMoney,
      skill: tuning.startSkill,
      hunger: tuning.startHunger,
      warmth: tuning.startWarmth,
      hangover: 0,
      heat: 0,
      dirtbag: 0,
      karma: 0,
    },
    items: {},
    bearBox: {},
    packed: {},
    flags: {},
    location: area.startLocation,
    camp: area.campLocation,
    introDialogue: area.introDialogue ?? null,
    tally: {},
    lastChatter: {},
    collapses: 0,
    fines: 0,
    climb: { goalRouteId: null, multiplier: 0, pitchesClimbed: 0, summited: false, attemptsUsed: 0 },
    wall: null,
    chase: null,
    paidNights: 0,
    partnerToday: null,
    loans: [],
    lendersBurned: [],
    storeSold: {},
    weather: { today: 'clear', tomorrow: 'clear' },
    stormsSoFar: 0,
    over: null,
    tuning: { ...tuningOverrides },
  };
  // Gender and name come from the seeded RNG, so a seed always gives the same climber.
  state.player.gender = chance(state, 0.5) ? 'f' : 'm';
  state.player.name = pick(state, state.player.gender === 'f' ? swedishNamesFemale : swedishNamesMale);
  // Day 1 is clear; tomorrow is already rolled so the forecast can show it.
  state.weather.tomorrow = rollWeather(state);
  for (const itemId of area.startKit) state.items[itemId] = (state.items[itemId] ?? 0) + 1;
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

// Where the player's camp is now: the area's campsite until you are evicted from it (M2).
export function campLocation(state: GameState): string {
  return state.camp;
}

export function isOver(state: GameState): EndCause | null {
  return state.over;
}
