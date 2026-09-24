// Unit tests for crag climbing: gains, the cap, penalties, requirements and booty.

import { describe, expect, it } from 'vitest';
import { apply, availableActions, newRun } from './index';
import { cragSkillGain } from './crags';
import { findCrag } from './lookup';
import { play, runAt } from './testHelpers';
import type { Action, GameState } from './types';
import { defaultTuning as tuning } from './tuning';

const swanSlab = findCrag('swan_slab')!;
const send: Action = { type: 'climb_crag', crag: 'swan_slab' };
const feed: Action = { type: 'effect', effect: { hunger: -100, warmth: 100 } };

// Eats, then sends the slab, waiting through the evening and night when the crag is closed.
function feedAndSend(state: GameState): GameState {
  let current = play(state, [feed]).state;
  while (current.phase === 'evening' || current.phase === 'night') current = play(current, [{ type: 'wait' }]).state;
  return play(current, [send]).state;
}

describe('climb_crag', () => {
  it('gains (cap - skill) x rate and costs the crag phases', () => {
    const { state, events } = apply(runAt('swan_slab'), send);
    const expected = Math.round(swanSlab.skillCap * tuning.cragGainRate);
    expect(state.stats.skill).toBe(expected);
    expect(events).toContainEqual({ type: 'climbed', crag: 'swan_slab', skillGained: expected });
    expect(state.phase).toBe('afternoon');
  });

  it('has diminishing gains and never teaches past the cap', () => {
    let state = runAt('swan_slab');
    const gains: number[] = [];
    for (let i = 0; i < 40; i++) {
      const before = state.stats.skill;
      state = feedAndSend(state);
      gains.push(state.stats.skill - before);
    }
    expect(state.stats.skill).toBe(swanSlab.skillCap);
    expect(gains[1]).toBeLessThanOrEqual(gains[0]);
    expect(gains[gains.length - 1]).toBe(0);
  });

  it('teaches less when hungry or hungover', () => {
    const fresh = newRun(1);
    const rough = apply(fresh, { type: 'effect', effect: { hunger: 70, hangover: 2 } }).state;
    expect(cragSkillGain(rough, swanSlab)).toBeLessThan(cragSkillGain(fresh, swanSlab));
  });

  it('refuses when you are not at the crag', () => {
    expect(apply(runAt('camp4'), send).events).toEqual([{ type: 'rejected', reason: 'not_here' }]);
  });

  it('is daylight only: refused in the evening and shown as closed', () => {
    const evening = play(runAt('swan_slab'), [{ type: 'wait' }, { type: 'wait' }]).state;
    expect(evening.phase).toBe('evening');
    expect(apply(evening, send).events).toEqual([{ type: 'rejected', reason: 'closed' }]);
    const option = availableActions(evening, { location: 'swan_slab', hotspotId: 'swan_slab_rock' })
      .find((candidate) => candidate.action.type === 'climb_crag');
    expect(option).toMatchObject({ enabled: false, reason: 'closed' });
  });

  it('refuses without the needed gear', () => {
    const barefoot = play(runAt('swan_slab'), [{ type: 'debug_give', item: 'climbing_shoes', n: -1 }]).state;
    expect(apply(barefoot, send).events).toEqual([{ type: 'rejected', reason: 'missing_gear' }]);
  });

  it('finds booty sometimes, and the same seed finds the same booty', () => {
    const runSends = (seed: number) => {
      let state = play(newRun(seed), [{ type: 'debug_goto', location: 'swan_slab' }]).state;
      for (let i = 0; i < 60; i++) state = feedAndSend(state);
      return state;
    };
    let booty = 0;
    for (let seed = 0; seed < 10; seed++) booty += runSends(seed).tally.booty_found ?? 0;
    expect(booty).toBeGreaterThan(0);
    expect(runSends(3)).toEqual(runSends(3));
  });
});
