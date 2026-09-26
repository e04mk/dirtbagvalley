// Unit tests for eating (use_item), buying and selling.

import { describe, expect, it } from 'vitest';
import { apply } from './index';
import { play, priciestItem, runAt } from './testHelpers';
import { defaultTuning as tuning } from './tuning';
import { findItem } from './lookup';

describe('use_item', () => {
  it('eats food: takes it, lowers hunger by calories, and counts it', () => {
    const state = runAt('camp4', { items: { top_ramen: 2 } });
    const { state: after } = apply(state, { type: 'use_item', item: 'top_ramen' });
    expect(after.items.top_ramen).toBe(1);
    expect(after.stats.hunger).toBe(Math.max(0, state.stats.hunger - Math.round(380 * tuning.hungerPerCalorie)));
    expect(after.tally.eaten_top_ramen).toBe(1);
  });

  it('hot food warms you by its warmth, cold food does not', () => {
    const state = runAt('camp4', { items: { top_ramen: 1, pizza_slice: 1 } });
    const hot = apply(state, { type: 'use_item', item: 'top_ramen' }).state;
    expect(hot.stats.warmth).toBe(Math.min(100, state.stats.warmth + (findItem('top_ramen')!.warmth ?? 0)));
    const cold = apply(state, { type: 'use_item', item: 'pizza_slice' }).state;
    expect(cold.stats.warmth).toBe(state.stats.warmth + (findItem('pizza_slice')!.warmth ?? 0));
  });

  it('booze warms you and adds a hangover level', () => {
    const state = runAt('camp4', { items: { beer: 1 } });
    const { state: after } = apply(state, { type: 'use_item', item: 'beer' });
    expect(after.stats.hangover).toBe(tuning.boozeHangover);
    expect(after.stats.warmth).toBeGreaterThan(state.stats.warmth);
  });

  it('leaves the leftover item behind (a beer leaves an empty can)', () => {
    const { state } = apply(runAt('camp4', { items: { beer: 1 } }), { type: 'use_item', item: 'beer' });
    const beer = findItem('beer')!;
    if (beer.leftover !== undefined) expect(state.items[beer.leftover]).toBe(1);
    expect(state.tally.drunk_beer).toBe(1);
  });

  it('eats your own food away from camp too (packing snacks only protects them)', () => {
    const away = runAt('swan_slab', { items: { top_ramen: 1 } });
    expect(apply(away, { type: 'use_item', item: 'top_ramen' }).state.items.top_ramen).toBeUndefined();
  });

  it('refuses gear and items you do not have', () => {
    const state = runAt('camp4');
    expect(apply(state, { type: 'use_item', item: 'beanie' }).events).toEqual([{ type: 'rejected', reason: 'cant_use' }]);
    expect(apply(state, { type: 'use_item', item: 'top_ramen' }).events).toEqual([{ type: 'rejected', reason: 'no_item' }]);
  });
});

describe('buy and sell', () => {
  it('buys at the store price and gives the item', () => {
    const state = runAt('yosemite_village');
    const { state: after } = apply(state, { type: 'buy', store: 'village_store', item: 'top_ramen' });
    expect(after.stats.money).toBe(350 - 35);
    expect(after.items.top_ramen).toBe(1);
  });

  it('refuses when broke, closed, or somewhere else', () => {
    const village = runAt('yosemite_village', { money: priciestItem('village_store').price - 1 });
    expect(apply(village, { type: 'buy', store: 'village_store', item: priciestItem('village_store').itemId }).events)
      .toEqual([{ type: 'rejected', reason: 'no_money' }]);
    const night = play(village, [{ type: 'wait' }, { type: 'wait' }, { type: 'wait' }]).state;
    expect(night.phase).toBe('night');
    expect(apply(night, { type: 'buy', store: 'village_store', item: 'top_ramen' }).events)
      .toEqual([{ type: 'rejected', reason: 'closed' }]);
    expect(apply(runAt('camp4'), { type: 'buy', store: 'village_store', item: 'top_ramen' }).events)
      .toEqual([{ type: 'rejected', reason: 'not_here' }]);
  });

  it('returns cans for 5 cents each, and never more than you have', () => {
    const state = runAt('yosemite_village', { items: { empty_can: 7 } });
    const { state: after } = apply(state, { type: 'sell', store: 'village_store', item: 'empty_can', n: 10 });
    expect(after.stats.money).toBe(350 + 7 * 5);
    expect(after.items.empty_can).toBeUndefined();
    expect(apply(state, { type: 'sell', store: 'village_store', item: 'beanie', n: 1 }).events)
      .toEqual([{ type: 'rejected', reason: 'not_wanted' }]);
  });
});
