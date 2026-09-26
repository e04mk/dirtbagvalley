// Unit tests for climbing on a wall: pitches, cruxes and big falls, bivies and a full summit run.
// Uses the made-up walls in wallFixtures.ts; pitch outcomes are forced with tuning overrides.

import { describe, expect, it, vi } from 'vitest';
import { apply, score } from './index';
import { play, runAt } from './testHelpers';
import type { Action, GameState, SimEvent } from './types';
import type { TuningOverrides } from './tuning';
import { defaultTuning } from './tuning';
import { gearWarmth } from './time';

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

const sends: TuningOverrides = { pitchChanceMin: 1, pitchChanceMax: 1 };
const fails: TuningOverrides = { pitchChanceMin: 0, pitchChanceMax: 0 };
const climb: Action = { type: 'climb_pitch' };
const cleanCrux: Action = { type: 'crux_result', success: true, quality: 1, placements: 4 };

// On the test wall at its base, first morning, with the given tuning.
function onWall(tuning: TuningOverrides = sends, items: Record<string, number> = {}): GameState {
  const state = runAt('el_cap_meadow', { items: { haul_bag: 1, wall_food: 4, water_jug: 4, ...items }, skill: 50 });
  state.partnerToday = 'normal_partner';
  state.tuning = tuning;
  return apply(state, { type: 'start_wall', wall: 'test_wall' }).state;
}

function rejection(events: SimEvent[]): string | undefined {
  const event = events.find((e) => e.type === 'rejected');
  return event?.type === 'rejected' ? event.reason : undefined;
}

describe('climb_pitch', () => {
  it('sends a normal pitch in half a phase', () => {
    const { state, events } = apply(onWall(), climb);
    expect(events).toContainEqual({ type: 'pitch_done', wall: 'test_wall', pitch: 0, success: true });
    expect(state.wall?.pitch).toBe(1);
    expect(state.climb.pitchesClimbed).toBe(1);
    expect(state.phase).toBe('morning');
    expect(play(state, [climb, cleanCrux]).state.phase).toBe('afternoon');
  });

  it('stops at a crux and waits for its result', () => {
    const { state, events } = play(onWall(), [climb, climb]);
    expect(events).toContainEqual({ type: 'crux_start', wall: 'test_wall', pitch: 1, moves: 8, pumpRate: 1, gearSpacing: 2 });
    expect(state.wall?.pendingCrux).not.toBeNull();
    expect(rejection(apply(state, climb).events)).toBe('crux_pending');
  });

  it('on a failure either loses a phase or drops gear, and the pitch is retried', () => {
    const { state, events } = apply(onWall(fails, { aiders: 1 }), climb);
    expect(state.wall?.pitch).toBe(0);
    const failed = events.find((e) => e.type === 'pitch_done');
    expect(failed).toMatchObject({ success: false });
    const lostPhase = state.phase === 'afternoon';
    const droppedGear = failed?.type === 'pitch_done' && failed.lost !== undefined;
    expect(lostPhase || droppedGear).toBe(true);
  });

  it('is refused off the wall and at night', () => {
    expect(rejection(apply(runAt('camp4'), climb).events)).toBe('not_on_wall');
    const night = onWall();
    night.phase = 'night';
    expect(rejection(apply(night, climb).events)).toBe('must_bivy');
  });
});

describe('crux_result', () => {
  it('a clean crux sends the pitch and teaches skill', () => {
    const before = play(onWall(), [climb, climb]).state;
    const { state, events } = apply(before, cleanCrux);
    expect(events).toContainEqual({ type: 'crux_over', success: true, bigFall: false });
    expect(state.wall?.pitch).toBe(2);
    expect(state.stats.skill).toBe(50 + defaultTuning.cruxSkillGain);
  });

  it('a fall with gear in costs a phase, and sometimes a wall food', () => {
    const before = play(onWall({ ...sends, cruxFallFoodChance: 1 }), [climb, climb]).state;
    const { state } = apply(before, { type: 'crux_result', success: false, quality: 0, placements: 4 });
    expect(state.wall?.pitch).toBe(1);
    expect(state.wall?.pendingCrux).toBeNull();
    expect(state.items.wall_food).toBe(3);
    expect(state.phase).toBe('afternoon');
  });

  it('a big fall sends you to the clinic, forces a bail or costs a phase', () => {
    const fall: Action = { type: 'crux_result', success: false, quality: 0, placements: 0 };
    const clinic = play(onWall({ ...sends, bigFallClinicChance: 1 }), [climb, climb, fall]);
    expect(clinic.events).toContainEqual({ type: 'crux_over', success: false, bigFall: true });
    expect(clinic.state.over).toBe('clinic');
    expect(clinic.state.flags.clinic_fall).toBe(true);
    const bailed = play(onWall({ ...sends, bigFallClinicChance: 0, bigFallBailChance: 1 }), [climb, climb, fall]);
    expect(bailed.state.over).toBeNull();
    expect(bailed.state.wall).toBeNull();
    expect(bailed.events).toContainEqual({ type: 'bailed', wall: 'test_wall', pitch: 1 });
    const shaken = play(onWall({ ...sends, bigFallClinicChance: 0, bigFallBailChance: 0 }), [climb, climb, fall]);
    expect(shaken.state.wall?.pitch).toBe(1);
    expect(shaken.state.phase).toBe('afternoon');
  });

  it('is refused without a pending crux', () => {
    expect(rejection(apply(onWall(), cleanCrux).events)).toBe('no_crux');
  });
});

describe('bivy', () => {
  // On the bivy ledge on top of pitch 2, in the evening.
  function eveningOnLedge(items: Record<string, number> = {}): GameState {
    const state = play(onWall(sends, items), [climb, climb, cleanCrux]).state;
    state.phase = 'evening';
    return state;
  }

  it('eats a day of supplies, takes the ledge off the cold and starts the next wall day', () => {
    const before = eveningOnLedge();
    before.weather.today = 'clear';
    const { state, events } = apply(before, { type: 'bivy' });
    const warmthLost = defaultTuning.nightWarmthLossBase - gearWarmth(before) - defaultTuning.bivyLedgeWarmth;
    expect(events).toContainEqual({ type: 'bivy', warmthLost, ate: { food: 2, water: 2 }, missing: { food: 0, water: 0 } });
    expect(state.items.wall_food).toBe(2);
    expect(state.wall?.wallDay).toBe(2);
    expect(state.phase).toBe('morning');
  });

  it('feeds you: your wall_food takes hunger off', () => {
    const before = eveningOnLedge();
    before.stats.hunger = 60;
    const { state } = apply(before, { type: 'bivy' });
    const hungerTicks = 2 * defaultTuning.hungerPerPhase;
    expect(state.stats.hunger).toBe(60 - defaultTuning.bivyFoodHunger + hungerTicks);
  });

  it('hurts when supplies are missing', () => {
    const before = eveningOnLedge();
    before.items.wall_food = 0;
    delete before.items.water_jug;
    const { state, events } = apply(before, { type: 'bivy' });
    expect(events.find((e) => e.type === 'bivy')).toMatchObject({ missing: { food: 2, water: 2 } });
    const hungerTicks = 2 * defaultTuning.hungerPerPhase;
    expect(state.stats.hunger).toBe(Math.min(100, before.stats.hunger + 2 * defaultTuning.bivyMissingFoodHunger + hungerTicks));
  });

  it('needs a ledge, unless you have a portaledge, and the evening', () => {
    const hanging = play(onWall(), [climb]).state;   // top of pitch 1: no ledge
    hanging.phase = 'evening';
    expect(rejection(apply(hanging, { type: 'bivy' }).events)).toBe('no_ledge');
    const withLedge = play(onWall(sends, { portaledge: 1 }), [climb]).state;
    withLedge.phase = 'evening';
    expect(rejection(apply(withLedge, { type: 'bivy' }).events)).toBeUndefined();
    expect(rejection(apply(onWall(), { type: 'bivy' }).events)).toBe('not_tired');
    expect(rejection(apply(runAt('camp4'), { type: 'bivy' }).events)).toBe('not_on_wall');
  });

  it('keeps the meadow coyotes away from you on the wall', () => {
    const { events } = apply(eveningOnLedge(), { type: 'bivy' });
    expect(events.some((e) => e.type === 'chase_start')).toBe(false);
  });
});

describe('summit', () => {
  it('ends the run with a summit and scores it', () => {
    const { state, events } = play(onWall(), [climb, climb, cleanCrux, climb, climb]);
    expect(events).toContainEqual({ type: 'run_over', cause: 'summit' });
    expect(state.over).toBe('summit');
    expect(state.climb.summited).toBe(true);
    expect(state.climb.pitchesClimbed).toBe(4);
    expect(score(state).climbingParts.summit).toBe(defaultTuning.scoreSummitBonus * 2);
  });
});
