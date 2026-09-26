// Prints the balance bot's results: how runs ended, how skill and money develop day by day,
// and what the bot spent its time on.
import type { BotOptions } from './options';
import type { RunMetrics } from './metrics';
import type { WallMetrics } from './wallMetrics';
import { printTargets } from './targets';
import { printWallTargets } from './wallTargets';
import { dollars, mean, spread } from './numbers';

export type DaySnapshot = { day: number; skill: number; money: number; hunger: number; warmth: number; heat: number };

export type RunResult = {
  seed: number;
  endCause: string;    // an EndCause, or 'stuck' if the run never ended
  day: number;
  total: number;
  skill: number;
  money: number;       // cents
  collapses: number;
  days: DaySnapshot[]; // one per day reached, taken at the start of the day
  metrics: RunMetrics;
  wallMetrics: WallMetrics; // when the goal wall's checklist came together, and how attempts went
  tally: Record<string, number>; // the final state's story tally (summit_<wallId>, bails, ...)
};

// Mean skill, money and hunger at the start of chosen days, over the runs still going that day.
function printDayTable(results: RunResult[]): void {
  console.log('Day  alive  skill  money    hunger  warmth  heat');
  for (const day of [1, 2, 3, 5, 7, 10, 14, 18, 21, 25, 28, 30, 40, 50, 60]) {
    const snapshots = results.map((result) => result.days.find((entry) => entry.day === day)).filter((entry) => entry !== undefined);
    if (snapshots.length === 0) continue;
    const alive = ((100 * snapshots.length) / results.length).toFixed(0) + '%';
    console.log(`${String(day).padStart(3)}  ${alive.padStart(5)}  ${mean(snapshots.map((s) => s.skill)).toFixed(1).padStart(5)}` +
      `  ${dollars(mean(snapshots.map((s) => s.money))).padStart(7)}  ${mean(snapshots.map((s) => s.hunger)).toFixed(0).padStart(6)}` +
      `  ${mean(snapshots.map((s) => s.warmth)).toFixed(0).padStart(6)}  ${mean(snapshots.map((s) => s.heat)).toFixed(0).padStart(4)}`);
  }
}

// The average number of times each planner choice was made per run.
function printActionCounts(results: RunResult[]): void {
  const names = [...new Set(results.flatMap((result) => Object.keys(result.metrics.actionCounts)))].sort();
  console.log('Choices per run (mean):');
  for (const name of names) {
    console.log(`  ${name.padEnd(24)} ${mean(results.map((result) => result.metrics.actionCounts[name] ?? 0)).toFixed(1)}`);
  }
}

export function printSummary(options: BotOptions, results: RunResult[], elapsedMs: number): void {
  console.log(`Dirtbag Valley balance bot: ${results.length} runs, strategy ${options.strategy}, ` +
    `seeds ${options.seed}..${options.seed + results.length - 1}` +
    (options.give.length > 0 ? `, given ${options.give.join(', ')}` : '') +
    (Object.keys(options.tuning).length > 0 ? `, tuning ${JSON.stringify(options.tuning)}` : '') + ` (${elapsedMs} ms)`);

  const causeCounts: Record<string, number> = {};
  for (const result of results) causeCounts[result.endCause] = (causeCounts[result.endCause] ?? 0) + 1;
  console.log('End causes:');
  for (const [cause, count] of Object.entries(causeCounts)) {
    console.log(`  ${cause.padEnd(10)} ${String(count).padStart(6)}  ${((100 * count) / results.length).toFixed(1)}%`);
  }

  console.log(spread('end day', results.map((result) => result.day)));
  console.log(spread('score', results.map((result) => result.total)));
  console.log(spread('skill', results.map((result) => result.skill)));
  console.log(spread('money ¢', results.map((result) => result.money)));
  console.log(spread('collapses', results.map((result) => result.collapses)));
  console.log('');
  printDayTable(results);
  console.log('');
  printActionCounts(results);
  console.log('');
  printWallTargets(results, options.wall);
  console.log('');
  printTargets(results);
}
