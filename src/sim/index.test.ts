// Unit tests for the sim core: determinism, purity, clamping, the clock and the end of the run.

import { describe, expect, it } from 'vitest';
import { apply, campLocation, isOver, newRun, score, availableActions } from './index';
import type { Action, GameState } from './types';
import { defaultTuning as tuning } from './tuning';
import { area } from '../data/area';
import { dailyHeatDrop } from './time';
import { playThrough } from './testHelpers';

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

  it('carries the area intro dialogue for the engine to open', () => {
    expect(newRun(1).introDialogue).toBe(area.introDialogue ?? null);
  });

  it('gives the same climber for the same seed and both genders over many seeds', () => {
    expect(newRun(42)).toEqual(newRun(42));
    const genders = new Set<string>();
    for (let seed = 0; seed < 50; seed++) genders.add(newRun(seed).player.gender);
    expect(genders).toEqual(new Set(['m', 'f']));
  });

  it('uses per-run tuning overrides without changing other runs', () => {
    const hungry = apply(newRun(1, { hungerPerPhase: 20 }), { type: 'wait' }).state;
    const normal = apply(newRun(1), { type: 'wait' }).state;
    expect(hungry.stats.hunger).toBe(tuning.startHunger + 20);
    expect(normal.stats.hunger).toBe(tuning.startHunger + tuning.hungerPerPhase);
    expect(newRun(1, { startWarmth: 50 }).stats.warmth).toBe(50);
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

  it('charges a hotspot cost, passes its time, and refuses when you are broke', () => {
    const buy: Action = { type: 'effect', effect: { give: [{ item: 'top_ramen', n: 1 }] }, cost: { money: 50, phase: 1 } };
    const bought = apply(newRun(1), buy).state;
    expect(bought.stats.money).toBe(300);
    expect(bought.items.top_ramen).toBe(1);
    expect(bought.phase).toBe('afternoon');
    const broke = apply(newRun(1), { ...buy, cost: { money: 1000 } });
    expect(broke.state.items.top_ramen).toBeUndefined();
    expect(broke.events).toEqual([{ type: 'rejected', reason: 'no_money' }]);
  });

  it('walks to a neighbour for free but travels by map for time', () => {
    const walked = apply(newRun(1), { type: 'walk', to: 'swan_slab' });
    expect(walked.state.location).toBe('swan_slab');
    expect(walked.state.phase).toBe('morning');
    expect(walked.events).toEqual([{ type: 'moved', to: 'swan_slab' }]);
    expect(campLocation(walked.state)).toBe('camp4');
    expect(apply(newRun(1), { type: 'travel', to: 'swan_slab' }).state.phase).toBe('afternoon');
  });

  it('walks only to neighbours; anywhere else needs the map', () => {
    expect(apply(newRun(1), { type: 'walk', to: 'yosemite_village' }).events)
      .toEqual([{ type: 'rejected', reason: 'not_neighbour' }]);
    const back = apply(apply(newRun(1), { type: 'walk', to: 'swan_slab' }).state, { type: 'walk', to: 'camp4' });
    expect(back.state.location).toBe('camp4');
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

  it('clears today_ flags at dawn and keeps the others', () => {
    let state = apply(newRun(1), { type: 'effect', effect: { setFlag: 'today_pizza' } }).state;
    state = apply(state, { type: 'effect', effect: { setFlag: 'met_lasse' } }).state;
    state = play(state, [{ type: 'wait' }, { type: 'wait' }]);
    expect(state.flags.today_pizza).toBe(true);
    const dawn = apply(state, { type: 'sleep' });
    expect(dawn.state.flags).toEqual({ met_lasse: true });
    expect(dawn.events).toContainEqual({ type: 'flag_cleared', flag: 'today_pizza' });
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
    for (let day = 1; day < area.seasonDays; day++) state = playThrough(state, [stayAlive, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }]);
    expect(state.day).toBe(area.seasonDays);
    expect(isOver(state)).toBeNull();
    state = playThrough(state, [stayAlive, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }]);
    expect(state.phase).toBe('night');
    if (state.chase !== null) state = apply(state, { type: 'chase_result', success: true, quality: 1 }).state;
    const last = apply(state, { type: 'wait' });
    expect(isOver(last.state)).toBe('season_end');
    expect(last.events).toContainEqual({ type: 'run_over', cause: 'season_end' });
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

  it('tuning: the day lost to a collapse cannot collapse you again', () => {
    expect(tuning.hungerAfterCollapse + 4 * tuning.hungerPerPhase).toBeLessThan(100);
  });

  it('sends you to the clinic at zero warmth and evicts you at max heat', () => {
    const cold = apply(newRun(1), { type: 'effect', effect: { warmth: -100 } }).state;
    expect(isOver(cold)).toBe('clinic');
    expect(cold.flags.clinic_cold).toBe(true);
    expect(isOver(apply(newRun(1), { type: 'effect', effect: { heat: 100 } }).state)).toBe('evicted');
  });

  it('marks a hunger-collapse clinic with clinic_hunger', () => {
    let state = newRun(1);
    for (let i = 0; i < tuning.collapsesBeforeClinic; i++) {
      state = apply(state, { type: 'effect', effect: { hunger: 100 } }).state;
    }
    expect(isOver(state)).toBe('clinic');
    expect(state.flags.clinic_hunger).toBe(true);
    expect(state.flags.clinic_cold).toBeUndefined();
  });
});

describe('ranger heat', () => {
  it('cools every morning, faster with karma, up to a limit', () => {
    const base = tuning.heatDropPerDay;
    expect(dailyHeatDrop(newRun(1))).toBe(base);
    const nice = apply(newRun(1), { type: 'effect', effect: { karma: tuning.karmaPerExtraHeatDrop } }).state;
    expect(dailyHeatDrop(nice)).toBe(base + Math.min(1, tuning.maxKarmaHeatDrop));
    const saint = apply(newRun(1), { type: 'effect', effect: { karma: 1000 } }).state;
    expect(dailyHeatDrop(saint)).toBe(base + tuning.maxKarmaHeatDrop);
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
