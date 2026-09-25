// Headlamps and climbing in the dark (contracts section 14): a headlamp opens a crag in the
// evening and at night; without one the climb is a risky option that can leave you benighted.
import { describe, expect, it } from 'vitest';
import { availableActions, isOver, newRun } from '../src/sim/index';
import type { GameState, SimEvent } from '../src/sim/types';
import type { TuningOverrides } from '../src/sim/tuning';
import { loadGameData, type Row } from './helpers/game-data';
import { atPhase, play, rejection, withItem, withStat } from './helpers/sim-helpers';

const data = loadGameData();
const crag = data.crags.find((candidate) => (candidate.hours ?? []).length > 0 && !(candidate.hours as string[]).includes('evening'));
const cragHotspot = crag
  ? data.locations.find((location) => location.id === crag.id)?.hotspots.find((spot: Row) => spot.actions.some((action: Row) => action.crag === crag.id))
  : undefined;
const hasHeadlamp = data.items.some((item) => item.id === 'headlamp');

// A fed, warm run standing at the crag in the evening (outside daylight hours).
function atCragInTheEvening(seed: number, tuning: TuningOverrides = {}, warmth = 100): GameState {
  let state = newRun(seed, tuning);
  state = play(state, [{ type: 'debug_goto', location: crag!.id }]).state;
  state = atPhase(state, 'evening');
  return withStat(withStat(state, 'hunger', 0), 'warmth', warmth);
}

function climbInDark(state: GameState): { state: GameState; events: SimEvent[] } {
  return play(state, [{ type: 'climb_crag', crag: crag!.id, inDark: true }]);
}

describe('headlamp data', () => {
  it('exists as gear and the Village Store sells it', () => {
    const headlamp = data.items.find((item) => item.id === 'headlamp');
    expect(headlamp?.kind).toBe('gear');
    const sellers = data.stores.filter((store) => (store.stock ?? []).some((entry: { itemId: string }) => entry.itemId === 'headlamp'));
    expect(sellers.map((store) => store.id)).toContain('village_store');
  });
});

describe.skipIf(!crag || !hasHeadlamp)('climbing after dark', () => {
  it('with a headlamp: a normal send in the evening, never benighted', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const state = withItem(atCragInTheEvening(seed, { darkClimbBenightedChance: 1 }), 'headlamp', 1);
      const { state: after, events } = play(state, [{ type: 'climb_crag', crag: crag!.id }]);
      expect(rejection(events)).toBeNull();
      expect(after.stats.skill).toBeGreaterThan(state.stats.skill);
      expect(events.some((event) => event.type === 'benighted')).toBe(false);
    }
  });

  it('without a headlamp, a plain climb outside hours is not a normal send', () => {
    const state = atCragInTheEvening(2);
    const { state: after, events } = play(state, [{ type: 'climb_crag', crag: crag!.id }]);
    expect(rejection(events)).not.toBeNull();
    expect(after.stats.skill).toBe(state.stats.skill);
  });

  it('the dark climb always sends; benighted chance 0 never strands you', () => {
    const state = atCragInTheEvening(3, { darkClimbBenightedChance: 0 });
    const { state: after, events } = climbInDark(state);
    expect(rejection(events)).toBeNull();
    expect(after.stats.skill).toBeGreaterThan(state.stats.skill);
    expect(events.some((event) => event.type === 'benighted')).toBe(false);
    expect(after.tally['dark_sends'] ?? 0).toBe(1);
  });

  it('benighted: stuck until morning, loses benightedWarmthLoss, emits benighted, counts both tallies', () => {
    const state = atCragInTheEvening(4, { darkClimbBenightedChance: 1, benightedWarmthLoss: 60 });
    const { state: after, events } = climbInDark(state);
    const benighted = events.find((event) => event.type === 'benighted');
    expect(benighted).toMatchObject({ type: 'benighted', crag: crag!.id });
    expect(after.phase).toBe('morning');
    expect(after.day).toBe(state.day + 1);
    // The night's other changes (the sun is down, so no gain) come on top of the 60.
    expect(after.stats.warmth).toBeLessThanOrEqual(100 - 60);
    expect(after.tally['benighted'] ?? 0).toBe(1);
    expect(after.tally['dark_sends'] ?? 0).toBe(1);
    expect(isOver(after)).toBeNull();
  });

  it('benighted with too little warmth ends the run in the clinic', () => {
    const state = atCragInTheEvening(5, { darkClimbBenightedChance: 1, benightedWarmthLoss: 60 }, 40);
    const { state: after } = climbInDark(state);
    expect(after.stats.warmth).toBe(0);
    expect(isOver(after)).toBe('clinic');
  });

  it('the benighted roll is seeded: the same seed gives the same outcome, and about half strand', () => {
    const outcome = (seed: number) => climbInDark(atCragInTheEvening(seed, { darkClimbBenightedChance: 0.5 }))
      .events.some((event) => event.type === 'benighted');
    let stranded = 0;
    for (let seed = 1; seed <= 200; seed++) {
      expect(outcome(seed)).toBe(outcome(seed));
      if (outcome(seed)) stranded++;
    }
    expect(stranded).toBeGreaterThan(70);
    expect(stranded).toBeLessThan(130);
  });

  it.skipIf(!cragHotspot)('the menu offers the dark climb as risky without a headlamp, and as normal with one', () => {
    const context = { location: crag!.id, hotspotId: cragHotspot!.id };
    const withoutLamp = availableActions(atCragInTheEvening(6), context)
      .filter((option) => option.action.type === 'climb_crag');
    expect(withoutLamp.length).toBeGreaterThan(0);
    expect(withoutLamp.every((option) => option.risky === true)).toBe(true);
    expect(withoutLamp.every((option) => option.action.type === 'climb_crag' && option.action.inDark === true)).toBe(true);
    const withLamp = availableActions(withItem(atCragInTheEvening(6), 'headlamp', 1), context)
      .filter((option) => option.action.type === 'climb_crag');
    expect(withLamp.length).toBeGreaterThan(0);
    expect(withLamp.some((option) => option.risky)).toBe(false);
  });
});
