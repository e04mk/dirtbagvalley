// Per-run measurements for the balance targets (TASK.md section 9): income per hustle, the day
// warm gear was bought, hunger collapses and what bear chases cost.
import type { GameState } from '../../src/sim/types';
import * as world from './world';

const canPrice = world.buyerOf('empty_can')?.price ?? 0;
// Warm gear any store sells (the start kit's beanie is not for sale, so it does not count).
const warmGear = world.warmGearForSale().map((offer) => offer.itemId);
// A bag or tent: warm gear that isn't a small extra layer like the wool blanket.
const shelterWarmth = 10;
const shelter = world.warmGearForSale().filter((offer) => offer.warmth >= shelterWarmth).map((offer) => offer.itemId);
// "Near the cap" for the skill target: 90% of the first crag's cap.
const nearCap = Math.ceil(0.9 * (world.firstCrag()?.skillCap ?? 100));

export type ChaseCost = { caught: boolean; foodValueLost: number; warmthLost: number; phasesLost: number };

// The early-game money targets (TASK.md 9) are about the first couple of weeks; once a run's
// wall phase starts, whole-run averages get diluted (or, while a wall goal is blocked, wasted
// shuttling to a trailhead), so income earned in this window is tracked separately.
export const earlyWindowDays = 15;

export type RunMetrics = {
  cashByHustle: Record<string, number>;      // cents earned (cans at their buy-back price), by "why"
  earlyCash: number;                         // cashByHustle's total, but only while day <= earlyWindowDays
  spendByWhy: Record<string, number>;        // cents spent, by label (fee_paid, buy_food, buy_gear...)
  foodByHustle: Record<string, number>;      // food found or earned, priced by calories (cents), by label
  bagDay: number | null;                     // first day you owned a bag or tent (not the blanket)
  gearDays: Record<string, number>;          // first day you owned each piece of warm gear
  chases: ChaseCost[];
  sends: number;                             // successful crag sends so far
  sendsToNearCap: number | null;             // sends it took to reach 90% of the first crag's cap
  actionCounts: Record<string, number>;
};

export function newMetrics(): RunMetrics {
  return { cashByHustle: {}, earlyCash: 0, spendByWhy: {}, foodByHustle: {}, bagDay: null, gearDays: {}, chases: [], sends: 0, sendsToNearCap: null, actionCounts: {} };
}

function foodValue(state: GameState): number {
  return world.foodItemIds().reduce((sum, id) => sum + (state.items[id] ?? 0) * world.foodValueOf(id), 0);
}

function phaseNumber(state: GameState): number {
  return (state.day - 1) * 4 + ['morning', 'afternoon', 'evening', 'night'].indexOf(state.phase);
}

function add(table: Record<string, number>, key: string, amount: number): void {
  table[key] = (table[key] ?? 0) + amount;
}

// Called after every step with the state before and after, and the label of what was done.
export function recordStep(metrics: RunMetrics, before: GameState, after: GameState, why: string, rejected: boolean): void {
  add(metrics.actionCounts, rejected ? `${why} (rejected)` : why, 1);
  // Cans count as income where they are found (worth their buy-back price); selling them only
  // turns cans into cash, so the sale itself is not counted again.
  const cansFound = (after.items['empty_can'] ?? 0) - (before.items['empty_can'] ?? 0);
  if (cansFound > 0) add(metrics.cashByHustle, why, cansFound * canPrice);
  const cashGained = after.stats.money - before.stats.money;
  if (cashGained > 0 && !why.startsWith('sell_')) {
    add(metrics.cashByHustle, why, cashGained);
    if (after.day <= earlyWindowDays) metrics.earlyCash += cashGained;
  }
  if (cansFound > 0 && after.day <= earlyWindowDays) metrics.earlyCash += cansFound * canPrice;
  if (cashGained < 0) add(metrics.spendByWhy, why, -cashGained);
  // Food bought is spending, not income; eating is not a loss either.
  const foodGained = foodValue(after) - foodValue(before);
  if (foodGained > 0 && !why.startsWith('buy')) add(metrics.foodByHustle, why, foodGained);
  if (!rejected && after.stats.skill > before.stats.skill && why.startsWith('climb')) {
    metrics.sends++;
    if (metrics.sendsToNearCap === null && after.stats.skill >= nearCap) metrics.sendsToNearCap = metrics.sends;
  }
  for (const id of warmGear) {
    if (metrics.gearDays[id] === undefined && (after.items[id] ?? 0) > 0) metrics.gearDays[id] = after.day;
  }
  if (metrics.bagDay === null && shelter.some((id) => (after.items[id] ?? 0) > 0)) metrics.bagDay = after.day;
}

export function recordChase(metrics: RunMetrics, before: GameState, after: GameState, success: boolean): void {
  metrics.chases.push({
    caught: !success,
    foodValueLost: Math.max(0, foodValue(before) - foodValue(after)),
    warmthLost: Math.max(0, before.stats.warmth - after.stats.warmth),
    phasesLost: phaseNumber(after) - phaseNumber(before),
  });
}
