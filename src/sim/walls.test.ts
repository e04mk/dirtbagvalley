// Unit tests for the wall actions on the ground: set_goal, start_wall and its rejections, the
// on_wall block and bail. Uses the made-up walls in wallFixtures.ts.

import { describe, expect, it, vi } from 'vitest';
import { apply, newRun } from './index';
import { play, runAt } from './testHelpers';
import type { GameState } from './types';

vi.mock('../data/walls', async () => {
  const fixtures = await import('./wallFixtures');
  return { walls: [fixtures.testWall, fixtures.topWall] };
});
vi.mock('./lookup', async (importOriginal) => {
  const original = await importOriginal<typeof import('./lookup')>();
  const fixtures = await import('./wallFixtures');
  return {
    ...original,
    findNpc: (id: string) => fixtures.testPartners.find((npc) => npc.id === id) ?? original.findNpc(id),
  };
});

const supplies = { haul_bag: 1, wall_food: 4, water_jug: 4 };

// Standing at the test wall's start, fed, skilled enough, with supplies and a partner.
function readyAtWall(partner = 'normal_partner', location = 'el_cap_meadow'): GameState {
  const state = runAt(location, { items: supplies, skill: 50 });
  state.partnerToday = partner;
  return state;
}

function reasonFor(state: GameState, wall = 'test_wall'): string | undefined {
  const event = apply(state, { type: 'start_wall', wall }).events.find((e) => e.type === 'rejected');
  return event?.type === 'rejected' ? event.reason : undefined;
}

describe('set_goal', () => {
  it('sets the goal and its multiplier', () => {
    const state = apply(runAt('camp4'), { type: 'set_goal', wall: 'test_wall' }).state;
    expect(state.climb.goalRouteId).toBe('test_wall');
    expect(state.climb.multiplier).toBe(2);
  });

  it('refuses an unknown wall and a change after a wall was started', () => {
    expect(apply(runAt('camp4'), { type: 'set_goal', wall: 'nope' }).events).toContainEqual({ type: 'rejected', reason: 'no_wall' });
    const started = play(readyAtWall(), [{ type: 'start_wall', wall: 'test_wall' }, { type: 'bail' }]).state;
    expect(apply(started, { type: 'set_goal', wall: 'top_wall' }).events).toContainEqual({ type: 'rejected', reason: 'goal_locked' });
  });
});

describe('start_wall', () => {
  it('puts you on the wall with your partner and counts the attempt', () => {
    const { state, events } = apply(readyAtWall(), { type: 'start_wall', wall: 'test_wall' });
    expect(events).toContainEqual({ type: 'wall_started', wall: 'test_wall' });
    expect(state.wall).toMatchObject({ wallId: 'test_wall', pitch: 0, wallDay: 1, partner: 'normal_partner' });
    expect(state.climb).toMatchObject({ goalRouteId: 'test_wall', multiplier: 2, attemptsUsed: 1 });
  });

  it('rejects with the contract reasons', () => {
    expect(reasonFor(readyAtWall(), 'nope')).toBe('no_wall');
    expect(reasonFor(readyAtWall('normal_partner', 'camp4'))).toBe('not_here');
    // Morning and afternoon are both fine (you walk in with today's partner); evening is not.
    expect(reasonFor(play(readyAtWall(), [{ type: 'wait' }]).state)).toBeUndefined();
    expect(reasonFor(play(readyAtWall(), [{ type: 'wait' }, { type: 'wait' }]).state)).toBe('not_morning');
    expect(reasonFor(play(readyAtWall(), [{ type: 'debug_set_stat', stat: 'skill', value: 5 }]).state)).toBe('too_hard');
    const alone = readyAtWall();
    alone.partnerToday = null;
    expect(reasonFor(alone)).toBe('no_partner');
    expect(reasonFor(readyAtWall('normal_partner', 'curry_village'), 'top_wall')).toBe('need_top_partner');
    expect(reasonFor(play(readyAtWall(), [{ type: 'debug_give', item: 'wall_food', n: -1 }]).state)).toBe('missing_gear');
    const stormy = readyAtWall();
    stormy.weather.today = 'storm';
    expect(reasonFor(stormy)).toBe('storm');
  });

  it('starts the wall on the real path: hire at camp in the morning, travel there, start in the afternoon', () => {
    const atCamp = play(newRun(1), [
      { type: 'debug_give', item: 'haul_bag', n: 1 },
      { type: 'debug_give', item: 'wall_food', n: 4 },
      { type: 'debug_give', item: 'water_jug', n: 4 },
      { type: 'debug_set_stat', stat: 'skill', value: 50 },
      { type: 'hire_partner', npc: 'normal_partner' },
    ]).state;
    expect(atCamp.location).toBe('camp4');
    expect(atCamp.partnerToday).toBe('normal_partner');

    // Real travel (not debug_goto): it costs the phase but must not clear partnerToday, since
    // only dawn does that.
    const atWall = play(atCamp, [{ type: 'travel', to: 'el_cap_meadow' }]).state;
    expect(atWall).toMatchObject({ location: 'el_cap_meadow', phase: 'afternoon', partnerToday: 'normal_partner' });

    const { events } = apply(atWall, { type: 'start_wall', wall: 'test_wall' });
    expect(events).toContainEqual({ type: 'wall_started', wall: 'test_wall' });
  });

  it('allows one retry only', () => {
    let state = readyAtWall();
    state = play(state, [{ type: 'start_wall', wall: 'test_wall' }, { type: 'bail' }]).state;
    state.phase = 'morning';
    state = play(state, [{ type: 'start_wall', wall: 'test_wall' }, { type: 'bail' }]).state;
    expect(state.climb.attemptsUsed).toBe(2);
    state.phase = 'morning';
    expect(reasonFor(state)).toBe('no_attempts');
  });

  it("lets a top partner's gear and speed cover the checklist", () => {
    // Only 2 of 4 food and water: the top partner saves a day (2 person-days).
    const state = runAt('el_cap_meadow', { items: { haul_bag: 1, wall_food: 2, water_jug: 2 }, skill: 50 });
    state.partnerToday = 'top_partner';
    expect(reasonFor(state)).toBeUndefined();
    state.partnerToday = 'normal_partner';
    expect(reasonFor(state)).toBe('missing_gear');
  });

  it('walks in for approach phases and pays the approach water', () => {
    const { state } = apply(readyAtWall('top_partner', 'curry_village'), { type: 'start_wall', wall: 'top_wall' });
    expect(state.phase).toBe('afternoon');
    expect(state.items.water_jug).toBe(2);
  });
});

describe('on the wall', () => {
  it('blocks every other action except debug tools', () => {
    const state = apply(readyAtWall(), { type: 'start_wall', wall: 'test_wall' }).state;
    expect(apply(state, { type: 'wait' }).events).toEqual([{ type: 'rejected', reason: 'on_wall' }]);
    expect(apply(state, { type: 'set_goal', wall: 'top_wall' }).events).toEqual([{ type: 'rejected', reason: 'on_wall' }]);
    expect(apply(state, { type: 'debug_set_stat', stat: 'money', value: 5 }).state.stats.money).toBe(5);
  });
});

describe('bail', () => {
  it('rappels to the start, keeping the pitches', () => {
    let state = apply(readyAtWall(), { type: 'start_wall', wall: 'test_wall' }).state;
    state.tuning = { pitchChanceMin: 1, pitchChanceMax: 1 };
    state = play(state, [{ type: 'climb_pitch' }]).state;
    const { state: after, events } = apply(state, { type: 'bail' });
    expect(events).toContainEqual({ type: 'bailed', wall: 'test_wall', pitch: 1 });
    expect(after.wall).toBeNull();
    expect(after.location).toBe('el_cap_meadow');
    expect(after.climb.pitchesClimbed).toBe(1);
  });

  it('is refused on the ground', () => {
    expect(apply(runAt('camp4'), { type: 'bail' }).events).toContainEqual({ type: 'rejected', reason: 'not_on_wall' });
  });
});
