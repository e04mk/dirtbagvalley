// Unit tests for snacks in the backpack: packing at camp, eating away from camp, safety from raids.

import { describe, expect, it } from 'vitest';
import { apply, availableActions } from './index';
import { play, runAt } from './testHelpers';
import { defaultTuning as tuning } from './tuning';
import type { Action } from './types';

const packBar: Action = { type: 'pack_snack', item: 'granola_bar' };

describe('pack_snack', () => {
  it('moves one snack from camp into the backpack', () => {
    const { state, events } = apply(runAt('camp4', { items: { backpack: 1, granola_bar: 2 } }), packBar);
    expect(state.packed).toEqual({ granola_bar: 1 });
    expect(state.items.granola_bar).toBe(1);
    expect(events).toContainEqual({ type: 'packed', item: 'granola_bar', n: 1 });
  });

  it('needs camp, a backpack, a cold light snack and a free slot', () => {
    const reason = (items: Record<string, number>, action: Action, at = 'camp4') =>
      apply(runAt(at, { items }), action).events;
    expect(reason({ granola_bar: 1 }, packBar)).toEqual([{ type: 'rejected', reason: 'no_backpack' }]);
    expect(reason({ backpack: 1, granola_bar: 1 }, packBar, 'swan_slab')).toEqual([{ type: 'rejected', reason: 'not_at_camp' }]);
    expect(reason({ backpack: 1, top_ramen: 1 }, { type: 'pack_snack', item: 'top_ramen' })).toEqual([{ type: 'rejected', reason: 'not_a_snack' }]);
    expect(reason({ backpack: 1, wall_food: 1 }, { type: 'pack_snack', item: 'wall_food' })).toEqual([{ type: 'rejected', reason: 'not_a_snack' }]);
    const slots = tuning.packSnackSlots;
    const full = play(runAt('camp4', { items: { backpack: 1, granola_bar: slots + 1 } }), Array(slots).fill(packBar)).state;
    expect(apply(full, packBar).events).toEqual([{ type: 'rejected', reason: 'pack_full' }]);
  });
});

describe('eat_carried', () => {
  it('eats a packed snack away from camp with its normal effect and no time', () => {
    const packed = play(runAt('camp4', { items: { backpack: 1, granola_bar: 1 } }), [packBar, { type: 'debug_goto', location: 'swan_slab' }]).state;
    const { state } = apply(packed, { type: 'eat_carried', item: 'granola_bar' });
    expect(state.packed).toEqual({});
    expect(state.stats.hunger).toBe(Math.max(0, packed.stats.hunger - Math.round(200 * tuning.hungerPerCalorie)));
    expect(state.phase).toBe(packed.phase);
    expect(state.tally.eaten_granola_bar).toBe(1);
    expect(apply(state, { type: 'eat_carried', item: 'granola_bar' }).events).toEqual([{ type: 'rejected', reason: 'not_packed' }]);
  });

  it('is offered away from camp, and packing and unpacking at camp', () => {
    const atCamp = play(runAt('camp4', { items: { backpack: 1, granola_bar: 2 } }), [packBar]).state;
    const campTypes = availableActions(atCamp, { location: 'camp4' }).map((option) => option.action.type);
    expect(campTypes).toContain('pack_snack');
    expect(campTypes).toContain('unpack_snack');
    expect(campTypes).not.toContain('eat_carried');
    const away = apply(atCamp, { type: 'debug_goto', location: 'swan_slab' }).state;
    const awayOptions = availableActions(away, { location: 'swan_slab' });
    expect(awayOptions).toContainEqual({ action: { type: 'eat_carried', item: 'granola_bar' }, label: 'Granola bar', verb: 'eat', enabled: true });
    expect(awayOptions.map((option) => option.action.type)).not.toContain('pack_snack');
  });
});

describe('packed snacks', () => {
  it('spill out as loose food when the backpack is lost', () => {
    const packed = play(runAt('camp4', { items: { backpack: 1, granola_bar: 1 } }), [packBar]).state;
    const noPack = apply(packed, { type: 'debug_give', item: 'backpack', n: -1 });
    expect(noPack.state.packed).toEqual({});
    expect(noPack.state.items.granola_bar).toBe(1);
    expect(noPack.events).toContainEqual({ type: 'unpacked', item: 'granola_bar', n: 1 });
  });

  it('are not taken by night raids in camp', () => {
    const start = play(runAt('camp4', { items: { backpack: 1, granola_bar: 2 } }), [packBar]).state;
    const sureRaids = { ...start, tuning: { nightChipmunkChance: 1, nightBearChance: 1 } };
    const night = play(sureRaids, [{ type: 'wait' }, { type: 'wait' }, { type: 'wait' }, { type: 'sleep' }]).state;
    expect(night.items.granola_bar).toBeUndefined();   // the one left out is gone
    expect(night.packed).toEqual({ granola_bar: 1 });
  });
});
