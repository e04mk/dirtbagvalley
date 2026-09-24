// Unit tests for the bear box and night raids on food left out in camp.

import { describe, expect, it } from 'vitest';
import { apply, newRun } from './index';
import { play, runAt } from './testHelpers';
import type { Action, GameState } from './types';
import { area } from '../data/area';
import { dailyHeatDrop } from './time';

const toNight: Action[] = [{ type: 'wait' }, { type: 'wait' }, { type: 'wait' }];

// Sleeps through one night at camp with some food, for many seeds, and adds up the raids.
function raidsOverSeeds(prepare: Action[]): { chipmunk: number; bear: number } {
  const totals = { chipmunk: 0, bear: 0 };
  for (let seed = 0; seed < 100; seed++) {
    const start: GameState = play(newRun(seed), [{ type: 'debug_give', item: 'top_ramen', n: 3 }, ...prepare, ...toNight]).state;
    const { events } = apply(start, { type: 'sleep' });
    for (const event of events) {
      if (event.type === 'raid' && event.by === 'chipmunk') totals.chipmunk += 1;
      if (event.type === 'raid' && event.by === 'bear') totals.bear += 1;
    }
  }
  return totals;
}

describe('bear box', () => {
  it('stashes all food and gives it back', () => {
    const state = runAt('camp4', { items: { top_ramen: 2, pizza_slice: 1 } });
    const stashed = apply(state, { type: 'stash' }).state;
    expect(stashed.bearBox).toEqual({ top_ramen: 2, pizza_slice: 1 });
    expect(stashed.items.top_ramen).toBeUndefined();
    expect(stashed.items.beanie).toBe(1);
    const back = apply(stashed, { type: 'unstash', item: 'pizza_slice' }).state;
    expect(back.items.pizza_slice).toBe(1);
    expect(back.bearBox).toEqual({ top_ramen: 2 });
  });

  it('only works at camp, and only for food', () => {
    const away = runAt('swan_slab', { items: { top_ramen: 1 } });
    expect(apply(away, { type: 'stash' }).events).toEqual([{ type: 'rejected', reason: 'not_at_camp' }]);
    expect(apply(runAt('camp4'), { type: 'stash', item: 'beanie' }).events)
      .toEqual([{ type: 'rejected', reason: 'no_food' }]);
  });
});

describe('night raids', () => {
  it('raid food left out in camp, but never food in the bear box', () => {
    const leftOut = raidsOverSeeds([]);
    expect(leftOut.chipmunk).toBeGreaterThan(0);
    expect(leftOut.bear).toBeGreaterThan(0);
    expect(raidsOverSeeds([{ type: 'stash' }])).toEqual({ chipmunk: 0, bear: 0 });
  });

  it('do not happen away from camp', () => {
    expect(raidsOverSeeds([{ type: 'debug_goto', location: 'swan_slab' }])).toEqual({ chipmunk: 0, bear: 0 });
  });
});

describe('campsite fee', () => {
  const campsite = area.campsite!;
  const heatAfterNight = (prepare: Action[]) => {
    const evening = play(runAt('camp4'), [...prepare, { type: 'wait' }, { type: 'wait' }]).state;
    return apply(evening, { type: 'sleep' }).state;
  };

  it('an unsettled night in camp counts as squatting', () => {
    const night = heatAfterNight([]);
    expect(night.tally.nights_squatted).toBe(1);
    expect(night.stats.heat).toBe(Math.max(0, (campsite.unsettledNight.heat ?? 0) - dailyHeatDrop(night)));
  });

  it('settling (paying or squatting) covers the night, and nights away from camp are free', () => {
    const settled = heatAfterNight([{ type: 'effect', effect: { setFlag: campsite.settledFlag } }]);
    expect(settled.tally.nights_squatted).toBeUndefined();
    const away = heatAfterNight([{ type: 'debug_goto', location: 'swan_slab' }]);
    expect(away.tally.nights_squatted).toBeUndefined();
  });

  it('checks the flag before dawn clears it, so one settlement covers exactly one night', () => {
    const firstNight = heatAfterNight([{ type: 'effect', effect: { setFlag: campsite.settledFlag } }]);
    expect(firstNight.flags[campsite.settledFlag]).toBeUndefined();
    const secondNight = play(firstNight, [{ type: 'wait' }, { type: 'wait' }, { type: 'sleep' }]).state;
    expect(secondNight.tally.nights_squatted).toBe(1);
  });
});
