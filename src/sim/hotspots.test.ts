// Unit tests for availableActions: hotspot conditions, stores and crags turned into Actions.

import { describe, expect, it } from 'vitest';
import { apply, availableActions } from './index';
import { play, priciestItem, runAt } from './testHelpers';

describe('availableActions', () => {
  it('without a hotspot offers wait and sleep', () => {
    const types = availableActions(runAt('camp4'), { location: 'camp4' }).map((option) => option.action.type);
    expect(types).toEqual(['wait', 'sleep']);
  });

  it('only offers hotspot actions whose condition holds', () => {
    const context = { location: 'yosemite_village', hotspotId: 'degnans_dumpster' };
    const morning = runAt('yosemite_village');
    const evening = play(morning, [{ type: 'wait' }, { type: 'wait' }]).state;
    const dayDive = availableActions(morning, context).filter((option) => option.verb === 'dive');
    const nightDive = availableActions(evening, context).filter((option) => option.verb === 'dive');
    expect(dayDive).toHaveLength(1);
    expect(nightDive).toHaveLength(1);
    expect(dayDive[0].action).not.toEqual(nightDive[0].action);
  });

  it('turns a store into buy options, and the recycling bins into sell options', () => {
    const priciest = priciestItem('village_store');
    const state = runAt('yosemite_village', { items: { empty_can: 4 }, money: priciest.price - 1 });
    const shop = availableActions(state, { location: 'yosemite_village', hotspotId: 'village_store_door' });
    const ramen = shop.find((option) => option.action.type === 'buy' && option.action.item === 'top_ramen');
    expect(ramen?.enabled).toBe(true);
    const bag = shop.find((option) => option.action.type === 'buy' && option.action.item === priciest.itemId);
    expect(bag).toMatchObject({ enabled: false, reason: 'no_money' });

    const bins = availableActions(state, { location: 'yosemite_village', hotspotId: 'village_recycling' });
    const sell = bins.find((option) => option.action.type === 'sell');
    expect(sell?.action).toEqual({ type: 'sell', store: 'village_store', item: 'empty_can', n: 4 });
    expect(apply(state, sell!.action).state.stats.money).toBe(state.stats.money + 20);
  });

  it('every option it offers as enabled is accepted by apply', () => {
    const state = runAt('yosemite_village', { items: { empty_can: 2 }, money: 5000 });
    for (const hotspotId of ['village_store_door', 'village_recycling', 'degnans_door', 'degnans_dumpster']) {
      for (const option of availableActions(state, { location: 'yosemite_village', hotspotId })) {
        if (!option.enabled) continue;
        const rejected = apply(state, option.action).events.filter((event) => event.type === 'rejected');
        expect(rejected, `${hotspotId}: ${option.label}`).toEqual([]);
      }
    }
  });

  it('turns camp strip hotspots into bear box, sleep and pack options', () => {
    const state = runAt('camp4', { items: { top_ramen: 1 } });
    const box = availableActions(state, { location: 'camp_strip', hotspotId: 'strip_bearbox' });
    expect(box.find((option) => option.action.type === 'stash')?.enabled).toBe(true);
    expect(box.find((option) => option.action.type === 'unstash')).toMatchObject({ enabled: false, reason: 'not_in_box' });
    const snacks = availableActions(state, { location: 'camp_strip', hotspotId: 'strip_snacks' });
    expect(snacks.find((option) => option.opens === 'pack')).toBeDefined();
    const evening = play(state, [{ type: 'wait' }, { type: 'wait' }]).state;
    const tent = availableActions(evening, { location: 'camp_strip', hotspotId: 'strip_tent' });
    expect(tent.find((option) => option.action.type === 'sleep')?.enabled).toBe(true);
  });
});
