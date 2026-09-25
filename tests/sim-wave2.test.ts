// M2 wave 2 sim rules (contracts section 16): the 7-night limit, unsettled nights and the boulders,
// dawn ranger sweeps, coyotes, the snack-bag rule, partners and anyOf, loans, limited stock, weather.
import { describe, expect, it } from 'vitest';
import { newRun } from '../src/sim/index';
import type { GameState, SimEvent } from '../src/sim/types';
import type { TuningOverrides } from '../src/sim/tuning';
import { loadGameData, type Row } from './helpers/game-data';
import { atPhase, play, rejection, withItem, withStat } from './helpers/sim-helpers';

const data = loadGameData();
const area = data.areas[0];
const camp4Actions: Row[] = data.locations.find((spot) => spot.id === 'camp4')!.hotspots.flatMap((hotspot: Row) => hotspot.actions);
const payAction = camp4Actions.find((action) => action.effect?.paysNight)!;
const boulderAction = camp4Actions.find((action) => action.effect?.setCamp === 'camp4_boulders')!;
const npc = (id: string) => data.npcs.find((candidate) => candidate.id === id)!;

function events(state: GameState, action: Parameters<typeof play>[1][number]): { state: GameState; events: SimEvent[] } {
  return play(state, [action]);
}

function fedAndWarm(state: GameState): GameState {
  return withStat(withStat(state, 'hunger', 0), 'warmth', 100);
}

// Answers any pending chase (escaping), so the next action isn't blocked.
function settleChase(state: GameState): GameState {
  return state.chase ? play(state, [{ type: 'chase_result', success: true, quality: 1 }]).state : state;
}

// Sleeps through to the next morning, fed and warm, escaping any dawn sweep.
function nextMorning(state: GameState): GameState {
  let current = atPhase(fedAndWarm(state), 'night');
  current = play(fedAndWarm(current), [{ type: 'sleep' }]).state;
  return settleChase(current);
}

function pay(state: GameState): { state: GameState; events: SimEvent[] } {
  return events(state, { type: 'effect', effect: payAction.effect, cost: payAction.cost });
}

function rich(seed: number, tuning: TuningOverrides = {}): GameState {
  return withStat(fedAndWarm(newRun(seed, tuning)), 'money', 100_000);
}

// No dawn sweeps, so the camp tests are about the camp rules only.
const noSweeps: TuningOverrides = { dawnSweepBase: 0, dawnSweepPerHeat: 0, dawnSweepAfterSquat: 0 };

describe('the Camp 4 night limit', () => {
  it(`pays ${area.campsite.nightLimit} nights, then 'not_renewed'`, () => {
    let state = rich(1, noSweeps);
    for (let night = 1; night <= area.campsite.nightLimit; night++) {
      const paid = pay(state);
      expect(rejection(paid.events), `night ${night}`).toBeNull();
      state = nextMorning(withStat(paid.state, 'money', 100_000));
    }
    expect(state.paidNights).toBe(area.campsite.nightLimit);
    const refused = pay(state);
    expect(rejection(refused.events)).toBe('not_renewed');
    expect(refused.state.stats.money).toBe(state.stats.money);
  });

  it('an unsettled night at the campground costs heat and counts as squatting', () => {
    const state = rich(2, noSweeps);
    const after = nextMorning(state);
    expect(after.stats.heat).toBeGreaterThan(state.stats.heat);
    expect(after.tally['nights_squatted'] ?? 0).toBe(1);
  });

  it('boulder camping moves the camp to the boulders and costs more cold than a paid night', () => {
    const paid = nextMorning(pay(rich(3, noSweeps)).state);
    const boulders = events(rich(3, noSweeps), { type: 'effect', effect: boulderAction.effect, cost: boulderAction.cost });
    expect(boulders.state.camp).toBe('camp4_boulders');
    const warmthAfter = (state: GameState) => {
      const night = play(atPhase(fedAndWarm(state), 'night'), [{ type: 'debug_set_stat', stat: 'warmth', value: 100 }, { type: 'sleep' }]).state;
      return settleChase(night).stats.warmth;
    };
    expect(warmthAfter(boulders.state)).toBeLessThan(warmthAfter(pay(rich(3, noSweeps)).state));
    expect(paid.camp).toBe('camp4');
  });
});

describe('dawn sweeps', () => {
  it('a certain sweep starts a ranger chase at dawn in camp; none without chance', () => {
    const sure = play(atPhase(rich(4, { dawnSweepBase: 1 }), 'night'), [{ type: 'sleep' }]);
    expect(sure.events.some((event) => event.type === 'chase_start' && event.threat === 'ranger')).toBe(true);
    const never = play(atPhase(rich(4, noSweeps), 'night'), [{ type: 'sleep' }]);
    expect(never.events.some((event) => event.type === 'chase_start')).toBe(false);
  });

  it('caught by a ranger: a fine and more heat', () => {
    const chased = play(atPhase(rich(5, { dawnSweepBase: 1 }), 'night'), [{ type: 'sleep' }]).state;
    expect(chased.chase?.threat).toBe('ranger');
    const caught = play(chased, [{ type: 'chase_result', success: false, quality: 0 }]).state;
    expect(caught.stats.heat).toBeGreaterThan(chased.stats.heat);
    expect(caught.fines + (chased.stats.money - caught.stats.money)).toBeGreaterThan(chased.fines);
  });
});

describe.skipIf(!data.locations.find((spot) => spot.id === 'el_cap_meadow')?.danger)('coyotes', () => {
  it('El Cap Meadow at night can start a coyote chase; by day it never does', () => {
    const meadow = data.locations.find((spot) => spot.id === 'el_cap_meadow')!;
    const nightPhase = meadow.danger.phases[0];
    let coyotes = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const state = atPhase(fedAndWarm(newRun(seed, noSweeps)), nightPhase);
      const arrived = play(state, [{ type: 'debug_goto', location: 'el_cap_meadow' }, { type: 'walk', to: 'manure_pile' }, { type: 'walk', to: 'el_cap_meadow' }]);
      if (arrived.events.some((event) => event.type === 'chase_start' && event.threat === 'coyote')) coyotes++;
      const byDay = play(fedAndWarm(newRun(seed, noSweeps)), [{ type: 'debug_goto', location: 'el_cap_meadow' }, { type: 'walk', to: 'manure_pile' }, { type: 'walk', to: 'el_cap_meadow' }]);
      expect(byDay.events.some((event) => event.type === 'chase_start')).toBe(false);
    }
    expect(coyotes).toBeGreaterThan(0);
  });
});

describe('the snack-bag rule', () => {
  function climbWithFood(withBackpack: boolean): { state: GameState; events: SimEvent[] } {
    let state = rich(6, { ...noSweeps, cragChipmunkChance: 1, cragRavenChance: 1 });
    state = play(state, [{ type: 'debug_goto', location: 'swan_slab' }]).state;
    state = withItem(state, 'top_ramen', 3);
    if (withBackpack) state = withItem(state, 'backpack', 1);
    return events(state, { type: 'climb_crag', crag: 'swan_slab' });
  }

  it('without a backpack the food left at the base gets raided', () => {
    const { state, events: happened } = climbWithFood(false);
    expect(state.items['top_ramen'] ?? 0).toBeLessThan(3);
    expect(happened.some((event) => event.type === 'raid' && (event as Row).at === 'crag')).toBe(true);
  });

  it('with a backpack the food climbs with you', () => {
    const { state, events: happened } = climbWithFood(true);
    expect(state.items['top_ramen']).toBe(3);
    expect(happened.some((event) => event.type === 'raid')).toBe(false);
  });
});

describe('partners', () => {
  const skye = npc('skye');
  const skyeAt = skye.places[0].location;

  function atSkye(seed: number): GameState {
    return play(rich(seed, noSweeps), [{ type: 'debug_goto', location: skyeAt }]).state;
  }

  it("won't climb with you until unlocked, then does for today, taking the demand", () => {
    const locked = events(atSkye(7), { type: 'hire_partner', npc: 'skye' });
    expect(rejection(locked.events)).toBe('not_unlocked');
    const met = play(atSkye(7), [{ type: 'effect', effect: { setFlag: skye.partner.unlock.flag } }]).state;
    const hired = events(met, { type: 'hire_partner', npc: 'skye' });
    expect(rejection(hired.events)).toBeNull();
    expect(hired.state.partnerToday).toBe('skye');
    expect(hired.state.stats.money).toBe(met.stats.money + (skye.partner.demand.money ?? 0));
    expect(nextMorning(hired.state).partnerToday).toBeNull();
  });

  it('After Six takes a partner who brings a rack in place of your own small rack', () => {
    const basics = ['climbing_shoes', 'harness', 'rope', 'belay_device'];
    let state = play(atSkye(8), [{ type: 'effect', effect: { setFlag: skye.partner.unlock.flag } }]).state;
    for (const item of basics) state = withItem(state, item, 1);
    state = withStat(state, 'skill', data.crags.find((crag) => crag.id === 'after_six')!.minSkill ?? 0);
    const alone = play(state, [{ type: 'debug_goto', location: 'manure_pile' }, { type: 'climb_crag', crag: 'after_six' }]);
    expect(rejection(alone.events)).not.toBeNull();
    const withPartner = play(state, [{ type: 'hire_partner', npc: 'skye' }, { type: 'debug_goto', location: 'manure_pile' }, { type: 'climb_crag', crag: 'after_six' }]);
    expect(rejection(withPartner.events)).toBeNull();
    expect(withPartner.state.stats.skill).toBeGreaterThan(state.stats.skill);
  });
});

describe('borrowing', () => {
  const nigel = npc('nigel');
  const loan = nigel.lends[0];
  const nigelAt = nigel.places[0];

  function atNigel(seed: number, karma: number): GameState {
    let state = rich(seed, noSweeps);
    state = play(state, [{ type: 'debug_goto', location: nigelAt.location }]).state;
    if (nigelAt.when?.phase) state = atPhase(state, nigelAt.when.phase[0]);
    return withStat(state, 'karma', karma);
  }

  it(`lends a ${loan.item} from karma ${loan.minKarma}, due in ${loan.days} days; a return pays karma`, () => {
    expect(rejection(events(atNigel(9, loan.minKarma - 1), { type: 'borrow', npc: 'nigel', item: loan.item }).events)).toBe('not_unlocked');
    const lent = events(atNigel(9, loan.minKarma), { type: 'borrow', npc: 'nigel', item: loan.item });
    expect(rejection(lent.events)).toBeNull();
    expect(lent.state.items[loan.item]).toBe(1);
    expect(lent.state.loans).toEqual([{ npc: 'nigel', item: loan.item, dueDay: lent.state.day + loan.days }]);
    const back = events(lent.state, { type: 'return_item', npc: 'nigel', item: loan.item });
    expect(rejection(back.events)).toBeNull();
    expect(back.state.loans).toEqual([]);
    expect(back.state.items[loan.item] ?? 0).toBe(0);
    expect(back.state.stats.karma).toBeGreaterThan(lent.state.stats.karma);
  });

  it('an overdue loan crashes karma, you keep the gear, and that NPC never lends again', () => {
    let state = events(atNigel(10, 50), { type: 'borrow', npc: 'nigel', item: loan.item }).state;
    const karmaBefore = state.stats.karma;
    for (let day = 0; day <= loan.days; day++) state = nextMorning(state);
    expect(state.loans).toEqual([]);
    expect(state.items[loan.item]).toBe(1);
    expect(state.stats.karma).toBeLessThan(karmaBefore);
    // Hand the kept gear on, so the next borrow isn't refused just for already having one.
    state = play(state, [{ type: 'effect', effect: { take: [{ item: loan.item, n: 1 }] } }]).state;
    const again = events(withStat(state, 'karma', 50), { type: 'borrow', npc: 'nigel', item: loan.item });
    expect(rejection(again.events)).toBe('wont_lend');
  });
});

describe('limited stock on the board', () => {
  const board = data.stores.find((store) => (store.stock ?? []).some((entry: Row) => entry.limit !== undefined))!;
  const entry = board.stock.find((candidate: Row) => candidate.limit !== undefined);

  it(`sells ${entry.limit} ${entry.itemId}, then 'out_of_stock' until the restock`, () => {
    let state = play(rich(11, noSweeps), [{ type: 'debug_goto', location: board.locationId }]).state;
    state = atPhase(state, board.hours[0]);
    for (let bought = 0; bought < entry.limit; bought++) {
      const buy = events(state, { type: 'buy', store: board.id, item: entry.itemId });
      expect(rejection(buy.events)).toBeNull();
      state = buy.state;
    }
    expect(rejection(events(state, { type: 'buy', store: board.id, item: entry.itemId }).events)).toBe('out_of_stock');
    for (let day = 0; day < board.restockDays; day++) state = nextMorning(withStat(state, 'money', 100_000));
    state = atPhase(state, board.hours[0]);
    expect(rejection(events(state, { type: 'buy', store: board.id, item: entry.itemId }).events)).toBeNull();
  });
});

describe('weather', () => {
  function season(seed: number): string[] {
    let state = rich(seed, noSweeps);
    const days: string[] = [state.weather.today];
    while (state.day < area.seasonDays && state.over === null) {
      state = nextMorning(withStat(state, 'money', 100_000));
      days.push(state.weather.today);
    }
    return days;
  }

  it('is seeded, and a season has at most maxStorms storms', () => {
    expect(season(12)).toEqual(season(12));
    for (let seed = 1; seed <= 40; seed++) {
      expect(season(seed).filter((weather) => weather === 'storm').length).toBeLessThanOrEqual(area.weather.maxStorms);
    }
  });

  it("a storm closes the crags ('storm') and makes the night colder than a clear one", () => {
    const base = play(fedAndWarm(newRun(13, noSweeps)), [{ type: 'debug_goto', location: 'swan_slab' }]).state;
    const stormy: GameState = { ...base, weather: { today: 'storm', tomorrow: 'clear' } };
    const clear: GameState = { ...base, weather: { today: 'clear', tomorrow: 'clear' } };
    expect(rejection(events(stormy, { type: 'climb_crag', crag: 'swan_slab' }).events)).toBe('storm');
    expect(rejection(events(clear, { type: 'climb_crag', crag: 'swan_slab' }).events)).toBeNull();
    const nightWarmth = (state: GameState) => play(atPhase(state, 'night'), [{ type: 'debug_set_stat', stat: 'warmth', value: 100 }, { type: 'sleep' }]).state.stats.warmth;
    expect(nightWarmth(stormy)).toBeLessThan(nightWarmth(clear));
  });
});
