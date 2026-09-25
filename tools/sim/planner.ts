// The day planner behind every bot strategy. A Style says what kind of player it is (active,
// lazy, careless, payer or squatter...); the planner turns the state into the next action plus
// a label ("why") naming the hustle, so the runner can report income and spending per hustle.
import { checkCondition } from '../../src/sim/index';
import type { Action, GameState } from '../../src/sim/types';
import * as world from './world';
import { climbingStep, gearToBuy, returnLoan } from './climbPlan';
import { area } from '../../src/data';

const areaNightLimit = (): number | undefined => area.campsite?.nightLimit;

export type Choice = { action: Action; why: string };

export type Style = {
  eatAt: number;            // hunger (0-100) at which the bot eats
  foodToCarry: number;      // food items it keeps in the pack after shopping
  climbs: boolean;          // climbs Swan Slab in the morning until the cap
  slabJobs: boolean;        // takes the paid jobs at Swan Slab (ropes, posing)
  villageEvening: 'home' | 'work' | 'dive'; // after the shift: head home, take the evening job
                                            // (Degnan's), or dive at dusk (bears)
  usesFire: boolean;        // sits by the camp fire in the evening
  fireAtNight: boolean;     // also sits by the fire at night in place of sleeping
  buysGear: boolean;        // climbs the gear ladder: the cheapest warm gear it lacks, where it is sold
  eatsForWarmth: boolean;   // eats warm food (ramen, cocoa, coffee, soup) when warmth drops below 50
  eatsWarmFood: boolean;    // false: buys and eats only cold food (the fire-only measure)
  steals: boolean;          // does free deeds that cost ranger heat (pocketing beans...)
  climbsHigher: boolean;    // works up the crags past Swan Slab: partners, loans, used gear (M2)
  gearBeforeBag: boolean;   // buys climbing gear after the blanket, before saving for the bag
  village: 'when_needed' | 'every_other_day' | 'every_day'; // how often it makes the village trip
  fee: 'pay' | 'squat' | 'mix' | 'skip'; // the nightly Camp 4 fee; 'mix' pays only when heat is high
  mixPayAtHeat: number;     // for 'mix': pay once heat reaches this
  moral: 'money' | 'karma'; // which tip to take when a tourist offers both
};

const tooHungryToClimb = 70;
const cansForcingATrip = 30;  // cans are sold on any village visit; this many forces a trip
const foodMoneyReserve = 100; // cents kept back for food when buying gear
const feePrice = 300;

function nightLimitReached(state: GameState): boolean {
  const limit = areaNightLimit();
  return limit !== undefined && state.paidNights >= limit;
}
const coldAt = 50;            // warmth below which a warm meal is worth eating

// True once a bag or tent is owned: from then on money can go to climbing gear.
function hasShelter(state: GameState): boolean {
  return world.warmGearForSale().some((offer) => offer.warmth >= 10 && count(state, offer.itemId) > 0);
}

// The next rung of the gear ladder: the cheapest warm gear for sale that it doesn't own yet.
function nextGear(state: GameState): ReturnType<typeof world.warmGearForSale>[number] | null {
  return world.warmGearForSale().filter((offer) => count(state, offer.itemId) === 0).sort((a, b) => a.price - b.price)[0] ?? null;
}

function count(state: GameState, itemId: string): number {
  return state.items[itemId] ?? 0;
}

function foodInPack(state: GameState): number {
  return world.foodItemIds().reduce((sum, id) => sum + count(state, id), 0);
}

// Walking to a neighbour is free; anywhere else goes by the map and costs a phase.
function goTo(state: GameState, locationId: string): Choice {
  if (world.hasExit(state.location, locationId)) return { action: { type: 'walk', to: locationId }, why: 'walk' };
  return { action: { type: 'travel', to: locationId }, why: 'travel' };
}

// Runs a data action if its condition holds right now, going there first.
function tryDataAction(state: GameState, dataAction: world.DataAction | null | undefined, why: string): Choice | null {
  if (!dataAction || !checkCondition(state, dataAction.action.when)) return null;
  if (state.location !== dataAction.locationId) return goTo(state, dataAction.locationId);
  return { action: { type: 'effect', effect: world.effectOf(dataAction), cost: dataAction.action.cost }, why };
}

function firstPossible(state: GameState, candidates: world.DataAction[], why: (candidate: world.DataAction) => string): Choice | null {
  for (const candidate of candidates) {
    const choice = candidate.locationId === state.location ? tryDataAction(state, candidate, why(candidate)) : null;
    if (choice) return choice;
  }
  return null;
}

// The Camp 4 fee, done in camp before leaving for the day.
function campFee(state: GameState, style: Style, camp: string): Choice | null {
  if (state.location !== camp || style.fee === 'skip') return null;
  const { pay, squat } = world.feeActions(camp);
  const canPay = state.stats.money >= feePrice;
  const wantsToPay = style.fee === 'pay' || (style.fee === 'mix' && state.stats.heat >= style.mixPayAtHeat);
  // After the night limit the rangers won't renew you: hide at the boulders instead.
  if (wantsToPay && nightLimitReached(state)) {
    // Past the limit a payer goes legal with YOSAR (a karma deed makes you a member), and sleeps
    // at the boulders until then.
    const joinYosar = world.findActions((action) => action.effect?.setFlag === 'yosar_member', camp)[0];
    const yosarNight = world.findActions((action) => action.effect?.setCamp === 'yosar_site', camp)[0];
    if (state.flags['yosar_member']) return tryDataAction(state, yosarNight, 'fee_yosar');
    const join = tryDataAction(state, joinYosar, 'join_yosar');
    if (join) return join;
    return tryDataAction(state, world.findActions((action) => action.effect?.setCamp === 'camp4_boulders', camp)[0], 'fee_boulders');
  }
  if (wantsToPay && canPay) return tryDataAction(state, pay, 'fee_paid');
  return tryDataAction(state, squat, 'fee_squatted');
}

// Everything free and instant where you stand: the fee, selling, free deeds and tips, eating.
function freeErrands(state: GameState, style: Style, camp: string): Choice | null {
  const giveBack = returnLoan(state);
  if (giveBack) return giveBack;
  const fee = campFee(state, style, camp);
  if (fee) return fee;
  for (const offer of world.sellOffers(state.location)) {
    if (count(state, offer.itemId) > 0 && offer.hours.includes(state.phase)) {
      return { action: { type: 'sell', store: offer.storeId, item: offer.itemId, n: count(state, offer.itemId) }, why: `sell_${offer.itemId}` };
    }
  }
  // Free deeds with a money and a karma version (the gawkers) are sorted the same way as tips.
  const deeds = world.freeDeeds(state.location).filter((deed) => style.steals || !((deed.action.effect?.heat ?? 0) > 0))
    .sort((a, b) => style.moral === 'money'
      ? (b.action.effect?.money ?? 0) - (a.action.effect?.money ?? 0)
      : (b.action.effect?.karma ?? 0) - (a.action.effect?.karma ?? 0));
  const deed = firstPossible(state, deeds, (candidate) => `free_${candidate.hotspotId}`);
  if (deed) return deed;
  // A tourist offers a money tip and a karma one; the style decides which to take.
  const tips = world.talkTips(state.location).sort((a, b) => style.moral === 'money'
    ? (b.action.effect?.money ?? 0) - (a.action.effect?.money ?? 0)
    : (b.action.effect?.karma ?? 0) - (a.action.effect?.karma ?? 0));
  const tip = firstPossible(state, tips, (candidate) => `talk_${candidate.hotspotId}`);
  if (tip) return tip;
  const warmFood = world.foodItemIds().filter((id) => count(state, id) > 0 && world.warmthOf(id) > 0)
    .sort((a, b) => world.warmthOf(b) - world.warmthOf(a))[0];
  if (style.eatsForWarmth && state.stats.warmth < coldAt && warmFood) return { action: { type: 'use_item', item: warmFood }, why: 'eat_warm' };
  // A fire-only player (no_gear) eats only cold food, so meals never warm it.
  const food = world.foodItemIds().filter((id) => count(state, id) > 0 && (style.eatsWarmFood || world.warmthOf(id) === 0))
    .sort((a, b) => world.caloriesOf(b) - world.caloriesOf(a))[0];
  if (state.stats.hunger >= style.eatAt && food) return { action: { type: 'use_item', item: food }, why: 'eat' };
  // Climbing gear for the next crag, once the warm-gear ladder has its bag.
  const gearTime = !style.buysGear || hasShelter(state) || (style.gearBeforeBag && count(state, 'wool_blanket') > 0);
  if (style.climbsHigher && gearTime) {
    for (const item of gearToBuy(state)) {
      const offer = world.offerHere(state.location, item);
      if (offer && state.stats.money >= offer.price + foodMoneyReserve && offer.store.hours.includes(state.phase)) {
        return { action: { type: 'buy', store: offer.store.id, item }, why: `buy_${item}` };
      }
    }
  }
  const rung = style.buysGear ? nextGear(state) : null;
  if (rung && rung.store.locationId === state.location && state.stats.money >= rung.price + foodMoneyReserve && rung.store.hours.includes(state.phase)) {
    return { action: { type: 'buy', store: rung.store.id, item: rung.itemId }, why: `buy_${rung.itemId}` };
  }
  return null;
}

// Paid work here, best pay first (stocking shelves, pulling ropes, posing).
function bestCashJob(state: GameState): Choice | null {
  const jobs = world.cashJobs().filter((job) => job.locationId === state.location)
    .sort((a, b) => (b.action.effect?.money ?? 0) - (a.action.effect?.money ?? 0));
  return firstPossible(state, jobs, (job) => `job_${job.hotspotId}`);
}

function inVillage(state: GameState, style: Style, village: string, camp: string): Choice {
  // Warm food for the cold evenings: the most warmth per cent, kept at two in the pack.
  const warm = world.bestWarmFood(village);
  const warmInPack = world.foodItemIds().filter((id) => world.warmthOf(id) > 0).reduce((sum, id) => sum + count(state, id), 0);
  if (style.eatsForWarmth && warm && warmInPack < 2 && state.stats.money >= warm.price + foodMoneyReserve && warm.store.hours.includes(state.phase)) {
    return { action: { type: 'buy', store: warm.store.id, item: warm.itemId }, why: 'buy_warm_food' };
  }
  const food = world.cheapestFood(!style.eatsWarmFood);
  if (food && foodInPack(state) < style.foodToCarry && state.stats.money >= food.price && food.store.hours.includes(state.phase)) {
    return { action: { type: 'buy', store: food.store.id, item: food.itemId }, why: 'buy_food' };
  }
  const dives = world.actionsWithVerb('dive').filter((dive) => dive.locationId === village);
  if (state.phase === 'afternoon') {
    const work = bestCashJob(state) ?? firstPossible(state, dives, () => 'dive_day');
    if (work) return work;
  }
  if (state.phase === 'evening') {
    if (style.villageEvening === 'work') {
      const work = bestCashJob(state) ?? firstPossible(state, world.foodJobs(), (job) => `food_job_${job.hotspotId}`);
      if (work) return work;
    }
    if (style.villageEvening === 'dive') {
      const dive = firstPossible(state, dives, () => 'dive_dusk');
      if (dive) return dive;
    }
  }
  if (state.phase === 'morning') return { action: { type: 'wait' }, why: 'wait' };
  return goTo(state, camp);
}

export function plan(state: GameState, style: Style): Choice {
  // Every camp spot (the campground, the boulders, the YOSAR site) is in the area's camp location.
  const camp = area.campLocation;
  const village = world.cheapestFood()?.store.locationId ?? camp;
  const crag = world.firstCrag();
  const fire = world.fireAction(camp, false);

  const errand = freeErrands(state, style, camp);
  if (errand) return errand;
  if (state.location === village) return inVillage(state, style, village, camp);

  if (state.phase === 'night') {
    if (state.location !== camp) return goTo(state, camp);
    const warmUp = style.usesFire && style.fireAtNight && state.stats.warmth < 70 ? tryDataAction(state, fire, 'fire_night') : null;
    return warmUp ?? { action: { type: 'sleep' }, why: 'sleep' };
  }

  const skillDone = !style.climbs || !crag || state.stats.skill >= crag.skillCap;
  // Once the crag teaches nothing, alternate: village on odd days, the slab on even days.
  const rung = style.buysGear ? nextGear(state) : null;
  const gearWaits = rung !== null && rung.store.locationId === village && state.stats.money >= rung.price + foodMoneyReserve;
  const villageDay = gearWaits || style.village === 'every_day' || (style.village === 'every_other_day' && state.day % 2 === 1)
    || foodInPack(state) < Math.min(2, style.foodToCarry) || count(state, 'empty_can') >= cansForcingATrip
    || (skillDone && style.slabJobs && state.day % 2 === 1);
  if (state.phase === 'morning' && villageDay) return goTo(state, village);

  if (state.phase === 'evening') {
    if (state.location !== camp) return goTo(state, camp);
    const warmUp = style.usesFire ? tryDataAction(state, fire, 'fire') : null;
    return warmUp ?? { action: { type: 'wait' }, why: 'wait' };
  }

  // A player with nothing to do at the slab stays in camp and takes the paid jobs there.
  const staysInCamp = !style.slabJobs && skillDone;
  if (staysInCamp) {
    if (state.location !== camp) return goTo(state, camp);
    return bestCashJob(state) ?? { action: { type: 'wait' }, why: 'wait' };
  }
  if (style.climbsHigher && (state.phase === 'morning' || state.phase === 'afternoon')) {
    const step = climbingStep(state, goTo);
    if (step && !(step.why === 'climb_swan_slab' && skillDone)) return step;
  }
  const cragAt = crag ? world.cragLocation(crag) : camp;
  if (state.location !== cragAt) return goTo(state, cragAt);
  if (!skillDone && state.phase === 'morning' && state.stats.hunger < tooHungryToClimb) {
    return { action: { type: 'climb_crag', crag: crag.id }, why: 'climb' };
  }
  const job = style.slabJobs ? bestCashJob(state) : null;
  return job ?? { action: { type: 'wait' }, why: 'wait' };
}
