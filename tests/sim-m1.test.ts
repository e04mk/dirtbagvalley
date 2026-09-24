// M1 sim rules (contracts section 11): Effect.chance, buying and selling, using items,
// crag climbing up to the cap, and the bear chase. Store, crag and item ids come from src/data.
import { describe, expect, it } from 'vitest';
import { apply, newRun } from '../src/sim/index';
import type { GameState } from '../src/sim/types';
import { loadGameData, type Row } from './helpers/game-data';
import { atPhase, play, rejection, withItem, withStat } from './helpers/sim-helpers';

const data = loadGameData();
const allPhases: GameState['phase'][] = ['morning', 'afternoon', 'evening', 'night'];
const store = data.stores.find((candidate) => (candidate.stock ?? []).length > 0);
const recycler = data.stores.find((candidate) => (candidate.buys ?? []).length > 0);
const crag = data.crags[0];
const food = data.items.find((item) => item.kind === 'food' && (item.calories ?? 0) > 0);

// A fed, warm run with money, standing where the test needs it.
function readyRun(seed: number, location?: string): GameState {
  let state = withStat(withStat(newRun(seed), 'hunger', 0), 'warmth', 100);
  if (location) state = play(state, [{ type: 'debug_goto', location }]).state;
  return state;
}

function openPhase(target: Row): GameState['phase'] {
  return target.hours?.[0] ?? 'morning';
}

describe('Effect.chance', () => {
  const coinFlip = { type: 'effect' as const, effect: { chance: [{ p: 0.5, effect: { money: 100 } }] } };

  it('rolls the same way for the same seed', () => {
    for (let seed = 0; seed < 20; seed++) {
      expect(apply(newRun(seed), coinFlip).state).toEqual(apply(newRun(seed), coinFlip).state);
    }
  });

  it('succeeds about p of the time, never at p 0 and always at p 1', () => {
    const wins = (p: number) => Array.from({ length: 400 }, (_, seed) => seed).filter((seed) => {
      const start = newRun(seed);
      const after = apply(start, { type: 'effect', effect: { chance: [{ p, effect: { money: 100 } }] } }).state;
      return after.stats.money > start.stats.money;
    }).length;
    expect(wins(0)).toBe(0);
    expect(wins(1)).toBe(400);
    expect(wins(0.5)).toBeGreaterThan(160);
    expect(wins(0.5)).toBeLessThan(240);
  });
});

describe.skipIf(!store)('buy', () => {
  const entry = store?.stock[0];

  it('charges the price and gives the item', () => {
    const state = atPhase(withStat(readyRun(1, store!.locationId), 'money', 10_000), openPhase(store!));
    const before = state.items[entry.itemId] ?? 0;
    const { state: after, events } = play(state, [{ type: 'buy', store: store!.id, item: entry.itemId }]);
    expect(rejection(events)).toBeNull();
    expect(after.stats.money).toBe(10_000 - entry.price);
    expect(after.items[entry.itemId] ?? 0).toBe(before + 1);
  });

  it("is rejected with 'no_money' when you can't afford it", () => {
    const state = atPhase(withStat(readyRun(1, store!.locationId), 'money', entry.price - 1), openPhase(store!));
    const { state: after, events } = play(state, [{ type: 'buy', store: store!.id, item: entry.itemId }]);
    expect(rejection(events)).toBe('no_money');
    expect(after.items).toEqual(state.items);
    expect(after.stats.money).toBe(entry.price - 1);
  });

  const closedPhase = allPhases.find((phase) => !(store?.hours ?? allPhases).includes(phase));
  it.skipIf(!closedPhase)("is rejected with 'closed' outside store hours", () => {
    const state = atPhase(withStat(readyRun(1, store!.locationId), 'money', 10_000), closedPhase!);
    const { state: after, events } = play(state, [{ type: 'buy', store: store!.id, item: entry.itemId }]);
    expect(rejection(events)).toBe('closed');
    expect(after.stats.money).toBe(10_000);
  });
});

describe.skipIf(!recycler)('sell (can returns)', () => {
  const entry = recycler?.buys[0];

  it('pays the buy price for each item and takes them', () => {
    const state = withItem(atPhase(withStat(readyRun(2, recycler!.locationId), 'money', 0), openPhase(recycler!)), entry.itemId, 12);
    const { state: after, events } = play(state, [{ type: 'sell', store: recycler!.id, item: entry.itemId, n: 12 }]);
    expect(rejection(events)).toBeNull();
    expect(after.stats.money).toBe(12 * entry.price);
    expect(after.items[entry.itemId] ?? 0).toBe(0);
  });

  it('never pays for items you do not have', () => {
    const state = withItem(atPhase(withStat(readyRun(2, recycler!.locationId), 'money', 0), openPhase(recycler!)), entry.itemId, 2);
    const { state: after } = play(state, [{ type: 'sell', store: recycler!.id, item: entry.itemId, n: 10 }]);
    expect(after.stats.money).toBeLessThanOrEqual(2 * entry.price);
    expect(after.items[entry.itemId] ?? 0).toBe(0);
  });
});

describe.skipIf(!food)('use_item', () => {
  it('eating food lowers hunger and uses up one', () => {
    const state = withItem(withStat(newRun(3), 'hunger', 80), food!.id, 2);
    const { state: after, events } = play(state, [{ type: 'use_item', item: food!.id }]);
    expect(rejection(events)).toBeNull();
    expect(after.stats.hunger).toBeLessThan(80);
    expect(after.items[food!.id]).toBe(1);
  });

  it('is rejected for an item you do not have', () => {
    const state = withStat(newRun(3), 'hunger', 80);
    const { state: after, events } = play(state, [{ type: 'use_item', item: food!.id }]);
    expect(rejection(events)).not.toBeNull();
    expect(after.stats.hunger).toBe(80);
  });
});

describe.skipIf(!crag)('climb_crag', () => {
  it('raises skill, never past the cap, and teaches nothing at the cap', () => {
    let state = readyRun(4, crag!.locationId ?? crag!.id);
    const gains: number[] = [];
    for (let climb = 0; climb < 60 && state.over === null; climb++) {
      state = withStat(withStat(withStat(state, 'hunger', 0), 'warmth', 100), 'hangover', 0);
      const before = state.stats.skill;
      const { state: after, events } = play(state, [{ type: 'climb_crag', crag: crag!.id }]);
      if (rejection(events) !== null) break; // for example after dark
      gains.push(after.stats.skill - before);
      expect(after.stats.skill).toBeLessThanOrEqual(Math.max(before, crag!.skillCap));
      state = after;
    }
    expect(gains.length).toBeGreaterThan(0);
    expect(gains[0]).toBeGreaterThan(0);
    const atCap = withStat(readyRun(4, crag!.locationId ?? crag!.id), 'skill', crag!.skillCap);
    const { state: after } = play(atCap, [{ type: 'climb_crag', crag: crag!.id }]);
    expect(after.stats.skill).toBe(crag!.skillCap);
  });

  it('gains less when hungry or hungover', () => {
    const base = readyRun(5, crag!.locationId ?? crag!.id);
    const gain = (state: GameState) => play(state, [{ type: 'climb_crag', crag: crag!.id }]).state.stats.skill - state.stats.skill;
    const fresh = gain(base);
    expect(gain(withStat(base, 'hunger', 90))).toBeLessThan(fresh);
    expect(gain(withStat(base, 'hangover', 3))).toBeLessThan(fresh);
  });

  const neededItems = (crag?.needs ?? []).filter((need: Row) => need.item).map((need: Row) => need.item as string);
  it.skipIf(neededItems.length === 0)('is rejected without the gear it needs', () => {
    const base = readyRun(6, crag!.locationId ?? crag!.id);
    const withoutGear = play(base, [{ type: 'effect', effect: { take: neededItems.map((item: string) => ({ item, n: 99 })) } }]).state;
    const { state: after, events } = play(withoutGear, [{ type: 'climb_crag', crag: crag!.id }]);
    expect(rejection(events)).not.toBeNull();
    expect(after.stats.skill).toBe(withoutGear.stats.skill);
  });
});

describe('bear chase', () => {
  const foodIds = data.items.filter((item) => item.kind === 'food').map((item) => item.id);

  function inChase(seed: number): GameState {
    let state = readyRun(seed);
    for (const id of foodIds) state = withItem(state, id, 2);
    return play(state, [{ type: 'effect', effect: { event: 'chase_bear' } }]).state;
  }

  it("emits chase_start with the bear's parameters", () => {
    const { events } = play(readyRun(7), [{ type: 'effect', effect: { event: 'chase_bear' } }]);
    const start = events.find((event) => event.type === 'chase_start');
    expect(start).toMatchObject({ threat: 'bear' });
    if (start && start.type === 'chase_start') {
      expect(start.difficulty).toBeGreaterThanOrEqual(0);
      expect(start.difficulty).toBeLessThanOrEqual(1);
      expect(start.length).toBeGreaterThan(0);
    }
  });

  it.skipIf(foodIds.length === 0)('losing loses all carried food, escaping keeps it', () => {
    const lost = play(inChase(8), [{ type: 'chase_result', success: false, quality: 0 }]).state;
    const escaped = play(inChase(8), [{ type: 'chase_result', success: true, quality: 1 }]).state;
    for (const id of foodIds) {
      expect(lost.items[id] ?? 0, `${id} after losing`).toBe(0);
      expect(escaped.items[id] ?? 0, `${id} after escaping`).toBe(2);
    }
  });
});
