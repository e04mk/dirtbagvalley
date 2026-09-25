// Unit tests for the M2 wave 2 rules: the night limit, other camps, dawn sweeps, coyotes, the
// snack-bag rule, partners, loans, limited stock and the weather.

import { describe, expect, it } from 'vitest';
import { apply, campLocation, newRun } from './index';
import { findNpc } from './lookup';
import { play, playThrough, runAt } from './testHelpers';
import { area } from '../data/area';
import { crags } from '../data/crags';
import type { Action, GameState, SimEvent } from './types';
import { defaultTuning as tuning } from './tuning';

const payNight: Action = { type: 'effect', effect: { paysNight: true, setFlag: area.campsite!.settledFlag } };
const toNight: Action[] = [{ type: 'wait' }, { type: 'wait' }, { type: 'wait' }];
// Keeps the player fed and warm so long tests only test their own rule.
const stayAlive: Action = { type: 'effect', effect: { hunger: -100, warmth: 100 } };
const has = (events: SimEvent[], type: SimEvent['type']) => events.some((event) => event.type === type);

// A run at the NPC's first place, with extra stats set (for unlocks and karma).
function nearNpc(npcId: string, stats: Partial<Record<'karma' | 'dirtbag' | 'money', number>> = {}): GameState {
  const place = findNpc(npcId)!.places![0].location;
  const actions: Action[] = [{ type: 'debug_goto', location: place }];
  for (const [stat, value] of Object.entries(stats)) {
    actions.push({ type: 'debug_set_stat', stat: stat as 'karma', value });
  }
  return play(newRun(1), actions).state;
}

describe('campground', () => {
  it('refuses to renew you after the night limit', () => {
    let state = runAt('camp4', { money: 10000 });
    for (let night = 0; night < area.campsite!.nightLimit!; night++) {
      state = playThrough(state, [stayAlive, payNight, ...toNight, { type: 'sleep' }]);
    }
    expect(state.paidNights).toBe(area.campsite!.nightLimit);
    expect(apply(state, payNight).events).toEqual([{ type: 'rejected', reason: 'not_renewed' }]);
  });

  it('boulder camping moves your camp, costs its own night, and is not squatting', () => {
    const boulders = apply(runAt('camp4'), { type: 'effect', effect: { setCamp: 'camp4_boulders' } });
    expect(boulders.events).toContainEqual({ type: 'camp_changed', camp: 'camp4_boulders' });
    expect(campLocation(boulders.state)).toBe('camp4_boulders');
    const morning = play(boulders.state, [...toNight, { type: 'wait' }]).state;
    expect(morning.tally.nights_boulders).toBe(1);
    expect(morning.tally.nights_squatted).toBeUndefined();
  });

  it('the rangers sweep the camp at dawn: a ranger chase, only at camp', () => {
    const sweepy = newRun(1, { dawnSweepBase: 1 });
    const atCamp = play(sweepy, [...toNight, { type: 'wait' }]);
    expect(atCamp.state.chase?.threat).toBe('ranger');
    const away = play(sweepy, [{ type: 'debug_goto', location: 'swan_slab' }, ...toNight, { type: 'wait' }]);
    expect(away.state.chase).toBeNull();
  });

  it('a fine takes money and counts against the score', () => {
    const { state } = apply(runAt('camp4'), { type: 'effect', effect: { fine: 200 } });
    expect(state.stats.money).toBe(150);
    expect(state.fines).toBe(200);
  });
});

describe('coyotes and the snack bag', () => {
  it('El Cap Meadow at night can set off a coyote chase', () => {
    let coyotes = 0;
    for (let seed = 0; seed < 40; seed++) {
      const evening = play(newRun(seed), [{ type: 'wait' }, { type: 'wait' }]).state;
      const { state } = apply(evening, { type: 'travel', to: 'el_cap_meadow' });
      if (state.chase?.threat === 'coyote') coyotes++;
    }
    expect(coyotes).toBeGreaterThan(0);
  });

  it('climbing without a backpack leaves food at the base for the raiders', () => {
    const send: Action = { type: 'climb_crag', crag: 'swan_slab' };
    let raidedWithout = 0;
    let raidedWith = 0;
    for (let seed = 0; seed < 60; seed++) {
      const base = play(newRun(seed), [{ type: 'debug_goto', location: 'swan_slab' }, { type: 'debug_give', item: 'top_ramen', n: 3 }]).state;
      const without = apply(base, send).events;
      if (without.some((event) => event.type === 'raid' && event.at === 'crag')) raidedWithout++;
      const withPack = apply(play(base, [{ type: 'debug_give', item: 'backpack', n: 1 }]).state, send).events;
      if (has(withPack, 'raid')) raidedWith++;
    }
    expect(raidedWithout).toBeGreaterThan(10);
    expect(raidedWith).toBe(0);
  });
});

describe('partners', () => {
  it('hiring needs the unlock, takes the demand, and lasts until dawn', () => {
    expect(apply(nearNpc('skye'), { type: 'hire_partner', npc: 'skye' }).events)
      .toEqual([{ type: 'rejected', reason: 'not_unlocked' }]);
    const met = play(nearNpc('skye'), [{ type: 'effect', effect: { setFlag: 'met_skye' } }]).state;
    const hired = apply(met, { type: 'hire_partner', npc: 'skye' });
    expect(hired.state.partnerToday).toBe('skye');
    expect(hired.state.stats.money).toBe(met.stats.money - 100);
    expect(playThrough(hired.state, [...toNight, { type: 'wait' }]).partnerToday).toBeNull();
  });

  it('a partner who brings a rack stands in for the small rack on After Six', () => {
    const basics = { climbing_shoes: 1, harness: 1, rope: 1, belay_device: 1 };
    const noRack = runAt('manure_pile', { items: basics, skill: 50 });
    const afterSix: Action = { type: 'climb_crag', crag: 'after_six' };
    expect(apply(noRack, afterSix).events).toEqual([{ type: 'rejected', reason: 'missing_gear' }]);
    const withSkye = { ...noRack, partnerToday: 'skye' };
    expect(has(apply(withSkye, afterSix).events, 'climbed')).toBe(true);
  });
});

describe('crag skill floor', () => {
  it('a crag with minSkill refuses weaker climbers as too hard', () => {
    const astroman = crags.find((crag) => crag.minSkill !== undefined);
    if (astroman === undefined) return;
    const geared: Record<string, number> = {};
    for (const need of astroman.needs) if (need.item !== undefined) geared[need.item] = need.count ?? 1;
    const weak = runAt(astroman.locationId, { items: geared });
    expect(apply(weak, { type: 'climb_crag', crag: astroman.id }).events).toContainEqual({ type: 'rejected', reason: 'too_hard' });
  });
});

describe('loans', () => {
  it('borrow needs karma, return pays karma back', () => {
    expect(apply(nearNpc('skye'), { type: 'borrow', npc: 'skye', item: 'backpack' }).events)
      .toEqual([{ type: 'rejected', reason: 'not_unlocked' }]);
    const nice = nearNpc('skye', { karma: 10 });
    const lent = apply(nice, { type: 'borrow', npc: 'skye', item: 'backpack' });
    expect(lent.state.items.backpack).toBe(1);
    expect(lent.state.loans).toEqual([{ npc: 'skye', item: 'backpack', dueDay: 1 + 4 }]);
    const back = apply(lent.state, { type: 'return_item', npc: 'skye', item: 'backpack' });
    expect(back.state.loans).toEqual([]);
    expect(back.state.stats.karma).toBe(10 + tuning.loanReturnKarma);
  });

  it('an overdue loan crashes karma and burns the lender', () => {
    let state = apply(nearNpc('skye', { karma: 30 }), { type: 'borrow', npc: 'skye', item: 'backpack' }).state;
    for (let day = 0; day < 5; day++) state = playThrough(state, [stayAlive, ...toNight, { type: 'wait' }]);
    expect(state.loans).toEqual([]);
    expect(state.lendersBurned).toContain('skye');
    expect(state.stats.karma).toBeLessThanOrEqual(30 - tuning.loanOverdueKarma);
    expect(state.items.backpack).toBe(1);
  });
});

describe('limited stock and weather', () => {
  it('the board sells one of each until it restocks', () => {
    const buyBlanket: Action = { type: 'buy', store: 'camp4_board', item: 'wool_blanket' };
    const once = apply(runAt('camp4', { money: 10000 }), buyBlanket).state;
    expect(apply(once, buyBlanket).events).toEqual([{ type: 'rejected', reason: 'out_of_stock' }]);
    let later = once;
    for (let day = 0; day < 4; day++) later = playThrough(later, [stayAlive, ...toNight, { type: 'wait' }]);
    expect(has(apply(later, buyBlanket).events, 'rejected')).toBe(false);
  });

  it('a storm closes the crags and makes the night colder', () => {
    const stormy: GameState = { ...runAt('swan_slab'), weather: { today: 'storm', tomorrow: 'clear' } };
    expect(apply(stormy, { type: 'climb_crag', crag: 'swan_slab' }).events).toEqual([{ type: 'rejected', reason: 'storm' }]);
    const coldNight = (state: GameState) => {
      const events = play(state, [...toNight, { type: 'wait' }]).events;
      const cold = events.find((event) => event.type === 'night_cold');
      return cold?.type === 'night_cold' ? cold.warmthLost : 0;
    };
    const clear: GameState = { ...stormy, weather: { today: 'clear', tomorrow: 'clear' } };
    expect(coldNight(stormy) - coldNight(clear)).toBe(tuning.stormNightExtra);
  });

  it('never rolls more storms than the area allows, and forecasts a day ahead', () => {
    for (let seed = 0; seed < 30; seed++) {
      let state = newRun(seed);
      for (let day = 1; day < area.seasonDays; day++) {
        const tomorrow = state.weather.tomorrow;
        state = playThrough(state, [stayAlive, ...toNight, { type: 'wait' }]);
        if (state.over === null) expect(state.weather.today).toBe(tomorrow);
      }
      expect(state.stormsSoFar).toBeLessThanOrEqual(area.weather!.maxStorms);
    }
  });
});
