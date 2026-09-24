// Unit tests for the sim core: determinism, purity, clamping, the clock and the end of the run.

import { describe, expect, it } from 'vitest';
import { apply, isOver, newRun, score, availableActions } from './index';
import type { Action, GameState } from './types';
import * as tuning from './tuning';

// Applies a list of actions and returns the final state.
function play(state: GameState, actions: Action[]): GameState {
  let current = state;
  for (const action of actions) current = apply(current, action).state;
  return current;
}

// Keeps the player fed and warm so only the clock can end the run.
const stayAlive: Action = { type: 'effect', effect: { hunger: -100, warmth: 100 } };

describe('newRun', () => {
  it('starts on day 1, morning, in Camp 4 with $3.50 and the start kit', () => {
    const state = newRun(1);
    expect(state.day).toBe(1);
    expect(state.phase).toBe('morning');
    expect(state.location).toBe('camp4');
    expect(state.stats.money).toBe(350);
    expect(state.items).toEqual({ climbing_shoes: 1, chalk_bag: 1, beanie: 1 });
    expect(isOver(state)).toBeNull();
  });

  it('gives the same climber for the same seed and both genders over many seeds', () => {
    expect(newRun(42)).toEqual(newRun(42));
    const genders = new Set<string>();
    for (let seed = 0; seed < 50; seed++) genders.add(newRun(seed).player.gender);
    expect(genders).toEqual(new Set(['m', 'f']));
  });

  it('is plain data that survives a JSON round trip', () => {
    const state = newRun(7);
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  });
});

describe('apply', () => {
  it('is deterministic: same seed and actions give the same run', () => {
    const actions: Action[] = [{ type: 'wait' }, { type: 'travel', to: 'swan_slab' }, { type: 'wait' }];
    expect(play(newRun(9), actions)).toEqual(play(newRun(9), actions));
  });

  it('never changes the state it is given', () => {
    const state = newRun(3);
    const before = structuredClone(state);
    apply(state, { type: 'effect', effect: { money: 100, give: [{ item: 'rope', n: 1 }], phases: 2 } });
    expect(state).toEqual(before);
  });

  it('clamps stats to their ranges', () => {
    let state = newRun(1);
    state = apply(state, { type: 'effect', effect: { money: -10000, hangover: 9, skill: 500, karma: -5 } }).state;
    expect(state.stats.money).toBe(0);
    expect(state.stats.hangover).toBe(3);
    expect(state.stats.skill).toBe(100);
    expect(state.stats.karma).toBe(0);
  });

  it('never takes more items than you have', () => {
    const { state, events } = apply(newRun(1), { type: 'effect', effect: { take: [{ item: 'beanie', n: 5 }] } });
    expect(state.items.beanie).toBeUndefined();
    expect(events).toContainEqual({ type: 'item_lost', item: 'beanie', n: 1 });
  });
});

describe('time', () => {
  it('raises hunger each phase and rolls night over into the next morning', () => {
    let state = newRun(1);
    const phasesSeen: string[] = [];
    for (let i = 0; i < 4; i++) {
      state = apply(state, { type: 'wait' }).state;
      phasesSeen.push(state.phase);
    }
    expect(phasesSeen).toEqual(['afternoon', 'evening', 'night', 'morning']);
    expect(state.day).toBe(2);
    expect(state.stats.hunger).toBe(tuning.startHunger + 4 * tuning.hungerPerPhase);
  });

  it('costs more warmth on a night without shelter', () => {
    const evening = play(newRun(1), [{ type: 'wait' }, { type: 'wait' }]);
    const cold = apply(evening, { type: 'sleep' });
    const withBag = apply(play(evening, [{ type: 'debug_give', item: 'sleeping_bag', n: 1 }]), { type: 'sleep' });
    expect(cold.state.day).toBe(2);
    expect(cold.state.stats.warmth).toBeLessThan(withBag.state.stats.warmth);
  });

  it('refuses sleep in the morning', () => {
    const { state, events } = apply(newRun(1), { type: 'sleep' });
    expect(state.phase).toBe('morning');
    expect(events).toContainEqual({ type: 'rejected', reason: 'not_tired' });
    expect(availableActions(state, { location: 'camp4' }).find((o) => o.action.type === 'sleep')?.enabled).toBe(false);
  });

  it('ends the run with snow after the night of day 30', () => {
    let state = newRun(5);
    for (let day = 1; day < tuning.totalDays; day++) state = play(state, [stayAlive, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }]);
    expect(state.day).toBe(tuning.totalDays);
    expect(isOver(state)).toBeNull();
    state = play(state, [stayAlive, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }]);
    expect(state.phase).toBe('night');
    const last = apply(state, { type: 'wait' });
    expect(isOver(last.state)).toBe('snow');
    expect(last.events).toContainEqual({ type: 'run_over', cause: 'snow' });
    expect(apply(last.state, { type: 'wait' }).events).toEqual([{ type: 'rejected', reason: 'run_over' }]);
  });
});

describe('the body', () => {
  it('collapses at maximum hunger and loses a day', () => {
    const { state, events } = apply(newRun(1), { type: 'effect', effect: { hunger: 100 } });
    expect(events).toContainEqual({ type: 'collapsed' });
    expect(state.day).toBe(2);
    expect(state.collapses).toBe(1);
  });

  it('sends you to the clinic at zero warmth and evicts you at max heat', () => {
    expect(isOver(apply(newRun(1), { type: 'effect', effect: { warmth: -100 } }).state)).toBe('clinic');
    expect(isOver(apply(newRun(1), { type: 'effect', effect: { heat: 100 } }).state)).toBe('evicted');
  });
});

describe('score', () => {
  it('adds dirtbag, karma and climbing', () => {
    const state = apply(newRun(1), { type: 'effect', effect: { dirtbag: 12, karma: 30, skill: 5 } }).state;
    const result = score(state);
    expect(result.climbing).toBe(5 * tuning.scoreSkillWeight);
    expect(result.total).toBe(12 + 30 + result.climbing);
  });
});
