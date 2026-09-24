// Unit tests for Effect.chance, chase starts and chase results.

import { describe, expect, it } from 'vitest';
import { apply, newRun } from './index';
import { findThreat } from './lookup';
import { play, runAt } from './testHelpers';
import type { Action } from './types';

const bear = findThreat('bear')!;
const bearEffect: Action = { type: 'effect', effect: { event: 'chase_bear' } };

describe('Effect.chance', () => {
  it('always runs p = 1, never runs p = 0', () => {
    const effect: Action = {
      type: 'effect',
      effect: { chance: [{ p: 1, effect: { karma: 2 } }, { p: 0, effect: { dirtbag: 9 } }] },
    };
    const { state } = apply(runAt('camp4'), effect);
    expect(state.stats.karma).toBe(2);
    expect(state.stats.dirtbag).toBe(0);
  });
});

describe('Effect.tally', () => {
  it('adds one to the named end-screen counter', () => {
    const twice: Action = { type: 'effect', effect: { tally: 'dumpster_dives' } };
    const { state } = apply(apply(runAt('camp4'), twice).state, twice);
    expect(state.tally.dumpster_dives).toBe(2);
  });
});

describe('chases', () => {
  it('chase_bear starts a chase with the threat data and blocks other actions', () => {
    const { state, events } = apply(runAt('yosemite_village'), bearEffect);
    expect(events).toContainEqual({ type: 'chase_start', threat: 'bear', difficulty: bear.difficulty, length: bear.length });
    expect(state.chase).toEqual({ threat: 'bear', difficulty: bear.difficulty, length: bear.length });
    expect(apply(state, { type: 'wait' }).events).toEqual([{ type: 'rejected', reason: 'in_chase' }]);
  });

  it('escaping clears the chase and runs the escape effect', () => {
    const chased = apply(runAt('yosemite_village', { items: { top_ramen: 2 } }), bearEffect).state;
    const { state, events } = apply(chased, { type: 'chase_result', success: true, quality: 1 });
    expect(state.chase).toBeNull();
    expect(events).toContainEqual({ type: 'chase_over', threat: 'bear', success: true, distracted: false });
    expect(state.items.top_ramen).toBe(2);
    expect(state.stats.dirtbag).toBe(bear.escapeEffect?.dirtbag ?? 0);
  });

  it('a bear that catches you takes all your food, but not your gear', () => {
    const chased = apply(runAt('yosemite_village', { items: { top_ramen: 2, pizza_slice: 1 } }), bearEffect).state;
    const { state } = apply(chased, { type: 'chase_result', success: false, quality: 0 });
    expect(state.items.top_ramen).toBeUndefined();
    expect(state.items.pizza_slice).toBeUndefined();
    expect(state.items.beanie).toBe(1);
    expect(state.tally.caught_by_bear).toBe(1);
  });

  it('drops the cheapest food first, and dropped food can save a lost chase', () => {
    const chased = apply(runAt('yosemite_village', { items: { top_ramen: 2, degnans_sandwich: 1 } }), bearEffect).state;
    const escaped = apply(chased, { type: 'chase_result', success: true, quality: 1, droppedFood: 1 }).state;
    expect(escaped.items.degnans_sandwich).toBe(1);
    expect(escaped.items.top_ramen).toBe(1);
    expect(escaped.tally.food_dropped).toBe(1);

    let saved = 0;
    for (let seed = 0; seed < 100; seed++) {
      const start = play(newRun(seed), [
        { type: 'debug_goto', location: 'yosemite_village' },
        { type: 'debug_give', item: 'top_ramen', n: 5 },
        bearEffect,
      ]).state;
      const { state, events } = apply(start, { type: 'chase_result', success: false, quality: 0, droppedFood: 3 });
      if (events.some((event) => event.type === 'chase_over' && event.success && event.distracted)) {
        saved++;
        expect(state.items.top_ramen).toBe(2); // the bear eats what you dropped, not the rest
      }
    }
    expect(saved).toBeGreaterThan(50);  // 1 - 0.65^3 is about 73%
    expect(saved).toBeLessThan(95);
  });

  it('refuses a chase result when nothing is chasing you', () => {
    expect(apply(runAt('camp4'), { type: 'chase_result', success: true, quality: 1 }).events)
      .toEqual([{ type: 'rejected', reason: 'no_chase' }]);
  });
});
