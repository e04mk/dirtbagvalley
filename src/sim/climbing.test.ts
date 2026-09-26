// Unit tests for crag climbing: gains, the cap, penalties, requirements and booty.

import { describe, expect, it } from 'vitest';
import { apply, availableActions, isOver, newRun } from './index';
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

  it('outside the crag hours: refused as a plain climb, offered as a risky dark climb', () => {
    const evening = play(runAt('swan_slab'), [{ type: 'wait' }, { type: 'wait' }]).state;
    expect(evening.phase).toBe('evening');
    expect(apply(evening, send).events).toEqual([{ type: 'rejected', reason: 'closed' }]);
    const option = availableActions(evening, { location: 'swan_slab', hotspotId: 'swan_slab_rock' })
      .find((candidate) => candidate.action.type === 'climb_crag');
    expect(option).toMatchObject({ enabled: true, risky: true, action: { type: 'climb_crag', inDark: true } });
  });

  it('a headlamp makes the dark climb a normal one', () => {
    const evening = play(runAt('swan_slab', { items: { headlamp: 1 } }), [{ type: 'wait' }, { type: 'wait' }]).state;
    const { state, events } = apply(evening, send);
    expect(events.some((event) => event.type === 'climbed')).toBe(true);
    expect(events.some((event) => event.type === 'benighted')).toBe(false);
    expect(state.phase).toBe('night');
    const option = availableActions(evening, { location: 'swan_slab', hotspotId: 'swan_slab_rock' })
      .find((candidate) => candidate.action.type === 'climb_crag');
    expect(option?.risky).toBeUndefined();
  });

  it('climbing in the dark counts the send and sometimes leaves you benighted until morning', () => {
    const darkSend: Action = { type: 'climb_crag', crag: 'swan_slab', inDark: true };
    let benightedRuns = 0;
    for (let seed = 0; seed < 100; seed++) {
      const evening = play(newRun(seed), [{ type: 'debug_goto', location: 'swan_slab' }, { type: 'wait' }, { type: 'wait' }]).state;
      const { state, events } = apply(evening, darkSend);
      expect(state.tally.dark_sends).toBe(1);
      expect(state.stats.skill).toBeGreaterThan(0);
      const stuck = events.find((event) => event.type === 'benighted');
      if (stuck === undefined) {
        expect(state.phase).toBe('night');
        continue;
      }
      benightedRuns++;
      expect(stuck).toEqual({ type: 'benighted', crag: 'swan_slab', warmthLost: tuning.benightedWarmthLoss });
      expect(state.tally.benighted).toBe(1);
      expect(state.day).toBe(2);
      expect(state.phase).toBe('morning');
      // The rock replaces the normal night cold, so no night_cold event.
      expect(events.some((event) => event.type === 'night_cold')).toBe(false);
    }
    expect(benightedRuns).toBeGreaterThan(30);
    expect(benightedRuns).toBeLessThan(70);
  });

  it('a benighted night at low warmth ends in the clinic', () => {
    const cold = play(newRun(1, { darkClimbBenightedChance: 1 }), [
      { type: 'debug_goto', location: 'swan_slab' },
      { type: 'wait' }, { type: 'wait' },
      { type: 'debug_set_stat', stat: 'warmth', value: 30 },
    ]).state;
    const { state, events } = apply(cold, { type: 'climb_crag', crag: 'swan_slab', inDark: true });
    expect(isOver(state)).toBe('clinic');
    expect(events).toContainEqual({ type: 'run_over', cause: 'clinic' });
    expect(state.flags.clinic_cold).toBe(true);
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

// A dialogue choice (Dee's "watch me toprope this thing") sends this same action with the
// speaking npc attached, which is how the engine's generic sim wiring (contracts 16) works.
describe('climb_crag from a dialogue choice', () => {
  const dialogueSend = { type: 'climb_crag' as const, crag: 'swan_slab', npc: 'dee' };

  it('gives the same skill gain and climbed event as the crag hotspot', () => {
    const plain = apply(runAt('swan_slab'), send);
    const viaDialogue = apply(runAt('swan_slab'), dialogueSend);
    expect(viaDialogue.events).toContainEqual({ type: 'climbed', crag: 'swan_slab', skillGained: plain.state.stats.skill });
    expect(viaDialogue.state.stats.skill).toBe(plain.state.stats.skill);
    expect(viaDialogue.state.phase).toBe(plain.state.phase);
  });

  it('fails quietly, with no rejected event, when the climb cannot happen right now', () => {
    const barefoot = play(runAt('swan_slab'), [{ type: 'debug_give', item: 'climbing_shoes', n: -1 }]).state;
    const { state, events } = apply(barefoot, dialogueSend);
    expect(events).toEqual([]);
    expect(state.stats.skill).toBe(barefoot.stats.skill);
  });
});
