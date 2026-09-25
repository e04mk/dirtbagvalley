// Smoke test for the public sim API (contracts section 1): determinism, purity, stat bounds
// and the 30-day limit. Systems' own detailed tests live next to the code in src/sim.
import { describe, expect, it } from 'vitest';
import { apply, isOver, newRun } from '../src/sim/index';
import { area } from '../src/data/area';
import { statRanges } from '../src/sim/tuning';
import type { Action, GameState, StatName } from '../src/sim/types';

const totalDays = area.seasonDays;
const phasesPerRun = totalDays * 4;
const wait: Action = { type: 'wait' };

// Applies actions in order and returns the final state.
function play(state: GameState, actions: Action[]): GameState {
  let current = state;
  for (const action of actions) current = apply(current, action).state;
  return current;
}

// Answers a pending chase (a dawn ranger sweep) by escaping, so waiting can go on.
function settleChase(state: GameState): GameState {
  return state.chase ? apply(state, { type: 'chase_result', success: true, quality: 1 }).state : state;
}

// Waits until the run ends, calling keepAlive before each step so a test can pin stats.
function waitUntilOver(state: GameState, keepAlive?: (s: GameState) => GameState): { state: GameState; steps: number } {
  let current = state;
  let steps = 0;
  while (isOver(current) === null && steps < phasesPerRun * 2) {
    if (keepAlive) current = keepAlive(current);
    current = settleChase(apply(current, wait).state);
    steps++;
  }
  return { state: current, steps };
}

function statsOutOfRange(state: GameState): string[] {
  const problems: string[] = [];
  for (const [stat, range] of Object.entries(statRanges) as [StatName, { min: number; max?: number }][]) {
    const value = state.stats[stat];
    if (!Number.isFinite(value) || value < range.min || (range.max !== undefined && value > range.max)) {
      problems.push(`day ${state.day} ${state.phase}: ${stat} = ${value}`);
    }
  }
  return problems;
}

describe('newRun', () => {
  it('gives the same state for the same seed', () => {
    expect(newRun(1234)).toEqual(newRun(1234));
  });

  it('gives plain, serialisable data', () => {
    const state = newRun(99);
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  });

  it('varies with the seed (player gender and name are random)', () => {
    const players = new Set(Array.from({ length: 20 }, (_, seed) => JSON.stringify(newRun(seed).player)));
    expect(players.size).toBeGreaterThan(1);
  });

  it('starts on day 1 with stats in range and the run not over', () => {
    const state = newRun(7);
    expect(state.day).toBe(1);
    expect(statsOutOfRange(state)).toEqual([]);
    expect(isOver(state)).toBeNull();
  });
});

describe('apply', () => {
  it('returns a new state and leaves the old one untouched', () => {
    const before = newRun(42);
    const snapshot = structuredClone(before);
    const { state: after, events } = apply(before, wait);
    expect(after).not.toBe(before);
    expect(before).toEqual(snapshot);
    expect(after).not.toEqual(before);
    expect(events.some((event) => event.type === 'phase_advanced')).toBe(true);
  });

  it('is deterministic: same seed and actions give the same state', () => {
    const actions: Action[] = [wait, wait, { type: 'sleep' }, wait, { type: 'wait' }, { type: 'sleep' }];
    expect(play(newRun(5), actions)).toEqual(play(newRun(5), actions));
  });
});

describe('a run of waiting', () => {
  it('keeps every stat in range and never passes day 30', () => {
    let state = newRun(11);
    const problems: string[] = [];
    for (let step = 0; step < phasesPerRun + 8 && isOver(state) === null; step++) {
      state = settleChase(apply(state, wait).state);
      problems.push(...statsOutOfRange(state));
      if (state.day > totalDays) problems.push(`day ${state.day} is past the last day`);
    }
    expect(problems).toEqual([]);
    expect(isOver(state), 'a run of only waiting should end somehow').not.toBeNull();
  });

  it('ends with season_end on day 30 when the player is kept fed and warm', () => {
    // Fed, warm and cool with the rangers (unsettled nights add heat), so only the calendar ends it.
    const keepFedAndWarm = (s: GameState): GameState => play(s, [
      { type: 'debug_set_stat', stat: 'hunger', value: 0 },
      { type: 'debug_set_stat', stat: 'warmth', value: 100 },
      { type: 'debug_set_stat', stat: 'heat', value: 0 },
    ]);
    const { state, steps } = waitUntilOver(newRun(3), keepFedAndWarm);
    expect(isOver(state)).toBe('season_end');
    expect(state.day).toBe(totalDays);
    expect(steps).toBe(phasesPerRun);
  });

  it('after the run is over, more actions change nothing', () => {
    const { state } = waitUntilOver(newRun(8));
    expect(apply(state, wait).state).toEqual(state);
  });
});
