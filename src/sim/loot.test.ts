// Unit tests for loot: where each kind of find is rolled, once a day, `once`, and the chance factor.

import { describe, expect, it, vi } from 'vitest';
import { apply, newRun } from './index';
import { findLocation } from './lookup';
import { play, runAt } from './testHelpers';
import type { Action, GameState, SimEvent } from './types';

vi.mock('./lookup', async (importOriginal) => {
  const original = await importOriginal<typeof import('./lookup')>();
  const fixtures = await import('./lootFixtures');
  return { ...original, lootEntries: () => fixtures.testLoot };
});

function foundIds(events: SimEvent[]): string[] {
  return events.flatMap((event) => (event.type === 'found' ? [event.textId] : []));
}

const toMorning: Action[] = [{ type: 'effect', effect: { hunger: -100, warmth: 100 } }, { type: 'wait' }, { type: 'wait' }, { type: 'wait' }, { type: 'sleep' }];

describe('loot', () => {
  it('finds crag loot after a send there', () => {
    const { state, events } = apply(runAt('swan_slab'), { type: 'climb_crag', crag: 'swan_slab' });
    expect(foundIds(events)).toEqual(['found_test_nut']);
    expect(events).toContainEqual({ type: 'found', item: 'granola_bar', money: undefined, textId: 'found_test_nut' });
    expect(state.items.granola_bar).toBe(1);
    expect(state.tally.loot_found).toBe(1);
  });

  it('finds trail money on map travel, and each entry only once a day', () => {
    const start = runAt('camp4');
    const first = apply(start, { type: 'travel', to: 'swan_slab' });
    expect(foundIds(first.events)).toEqual(['found_test_coins']);
    expect(first.state.stats.money).toBe(start.stats.money + 25);
    const again = apply(first.state, { type: 'travel', to: 'camp4' });
    expect(foundIds(again.events)).toEqual([]);
  });

  it('rolls again the next day', () => {
    const traveled = apply(runAt('camp4'), { type: 'travel', to: 'swan_slab' }).state;
    const nextDay: GameState = play(traveled, toMorning).state;
    expect(foundIds(apply(nextDay, { type: 'travel', to: 'camp4' }).events)).toEqual(['found_test_coins']);
  });

  it('finds location loot on arrival by walking, and a `once` find only once per run', () => {
    const meadow = findLocation('el_cap_meadow')!;
    const neighbour = meadow.exits[0].to;
    const first = apply(runAt(neighbour), { type: 'walk', to: 'el_cap_meadow' });
    expect(foundIds(first.events)).toContain('found_test_cam');
    const away = play(first.state, [{ type: 'debug_goto', location: neighbour }, ...toMorning]).state;
    expect(foundIds(apply(away, { type: 'walk', to: 'el_cap_meadow' }).events)).not.toContain('found_test_cam');
  });

  it('scales every chance with lootChanceFactor', () => {
    const state = play(newRun(1, { lootChanceFactor: 0 }), [{ type: 'debug_goto', location: 'camp4' }]).state;
    expect(foundIds(apply(state, { type: 'travel', to: 'swan_slab' }).events)).toEqual([]);
  });
});
