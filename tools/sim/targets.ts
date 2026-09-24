// Prints the early-game balance targets from TASK.md section 9, measured over the runs:
// nights survived, the day a sleeping bag gets bought, income per hustle, collapses and bears.
import type { RunResult } from './summary';
import { dollars, mean, spread } from './numbers';

function percent(part: number, whole: number): string {
  return `${((100 * part) / Math.max(1, whole)).toFixed(1)}%`;
}

function printNights(results: RunResult[]): void {
  const clinic = results.filter((result) => result.endCause === 'clinic');
  // A run that ends in the clinic on day d has survived d - 1 nights.
  console.log(`Nights survived, clinic runs (target 8-10 without a bag): ${clinic.length} runs`);
  if (clinic.length > 0) console.log('  ' + spread('nights', clinic.map((result) => result.day - 1)));
}

function printBag(results: RunResult[]): void {
  const bought = results.filter((result) => result.metrics.bagDay !== null);
  console.log(`Warm gear (bag or tent) bought (target: active by day 4-6, lazy never): ${percent(bought.length, results.length)} of runs`);
  if (bought.length > 0) console.log('  ' + spread('bag day', bought.map((result) => result.metrics.bagDay ?? 0)));
}

// Income and spending per day alive. Gross is all income (cans at their buy-back price);
// "keeps" is gross minus the camp fee and food, which is what goes towards gear.
function printIncome(results: RunResult[]): void {
  const perDay = (result: RunResult, amount: number) => amount / Math.max(1, result.day);
  const sum = (table: Record<string, number>) => Object.values(table).reduce((a, b) => a + b, 0);
  const gross = mean(results.map((result) => perDay(result, sum(result.metrics.cashByHustle))));
  const fee = mean(results.map((result) => perDay(result, result.metrics.spendByWhy['fee_paid'] ?? 0)));
  const food = mean(results.map((result) => perDay(result, result.metrics.spendByWhy['buy_food'] ?? 0)));
  const foodFound = mean(results.map((result) => perDay(result, sum(result.metrics.foodByHustle))));
  console.log(`Income per day (target gross $5-7; payer keeps ~$2, squatter ~$5; no hustle over 40%):`);
  console.log(`  gross ${dollars(gross)}  fee -${dollars(fee)}  food bought -${dollars(food)}  keeps ${dollars(gross - fee - food)}` +
    `  (plus food found worth ${dollars(foodFound)})`);
  const hustles = [...new Set(results.flatMap((result) => Object.keys(result.metrics.cashByHustle)))];
  const rows = hustles.map((hustle) => ({ hustle, cash: mean(results.map((result) => perDay(result, result.metrics.cashByHustle[hustle] ?? 0))) }))
    .sort((a, b) => b.cash - a.cash);
  for (const row of rows) {
    const flag = row.cash / Math.max(1, gross) > 0.4 ? '  <- over 40%' : '';
    console.log(`  ${row.hustle.padEnd(28)} ${dollars(row.cash).padStart(7)}  ${percent(row.cash, gross).padStart(6)}${flag}`);
  }
}

// Ranger heat: the day-10 level and when evictions happen.
function printHeat(results: RunResult[]): void {
  const day10 = results.map((result) => result.days.find((entry) => entry.day === 10)?.heat).filter((heat) => heat !== undefined);
  const evicted = results.filter((result) => result.endCause === 'evicted');
  console.log(`Heat on day 10: mean ${mean(day10).toFixed(0)}. Evicted: ${percent(evicted.length, results.length)}` +
    (evicted.length > 0 ? `, ${spread('on day', evicted.map((result) => result.day))}` : ''));
}

function printHungerAndBears(results: RunResult[]): void {
  const collapsed = results.filter((result) => result.collapses > 0);
  console.log(`Hunger collapses (target: careless players sometimes): ${percent(collapsed.length, results.length)} of runs, ` +
    `mean ${mean(results.map((result) => result.collapses)).toFixed(2)} per run`);
  const chases = results.flatMap((result) => result.metrics.chases);
  const caught = chases.filter((chase) => chase.caught);
  console.log(`Bear chases: ${mean(results.map((result) => result.metrics.chases.length)).toFixed(2)} per run, caught ${percent(caught.length, chases.length)}`);
  if (caught.length > 0) {
    console.log(`  when caught: food lost ${dollars(mean(caught.map((chase) => chase.foodValueLost)))}, ` +
      `warmth -${mean(caught.map((chase) => chase.warmthLost)).toFixed(1)}, phases lost ${mean(caught.map((chase) => chase.phasesLost)).toFixed(2)}`);
  }
}

export function printTargets(results: RunResult[]): void {
  console.log('Early-game targets (TASK.md 9):');
  printNights(results);
  printBag(results);
  printIncome(results);
  printHeat(results);
  printHungerAndBears(results);
}
