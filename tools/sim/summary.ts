// Prints the balance bot's results: how runs ended, on which day, and the score spread.
import type { BotOptions } from './options';

export type RunResult = {
  seed: number;
  endCause: string;    // an EndCause, or 'stuck' if the run never ended
  day: number;
  total: number;
  skill: number;
};

function percentile(sortedValues: number[], fraction: number): number {
  if (sortedValues.length === 0) return 0;
  const index = Math.min(sortedValues.length - 1, Math.floor(fraction * sortedValues.length));
  return sortedValues[index];
}

function spread(label: string, values: number[]): string {
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
  return `${label.padEnd(8)} min ${sorted[0]}  p10 ${percentile(sorted, 0.1)}  median ${percentile(sorted, 0.5)}` +
    `  p90 ${percentile(sorted, 0.9)}  max ${sorted[sorted.length - 1]}  mean ${mean.toFixed(1)}`;
}

export function printSummary(options: BotOptions, results: RunResult[], elapsedMs: number): void {
  console.log(`Dirtbag Valley balance bot: ${results.length} runs, wall ${options.wall}, ` +
    `strategy ${options.strategy}, seeds ${options.seed}..${options.seed + results.length - 1} (${elapsedMs} ms)`);

  const causeCounts: Record<string, number> = {};
  for (const result of results) causeCounts[result.endCause] = (causeCounts[result.endCause] ?? 0) + 1;
  console.log('End causes:');
  for (const [cause, count] of Object.entries(causeCounts)) {
    console.log(`  ${cause.padEnd(8)} ${String(count).padStart(6)}  ${((100 * count) / results.length).toFixed(1)}%`);
  }

  console.log(spread('day', results.map((result) => result.day)));
  console.log(spread('score', results.map((result) => result.total)));
  console.log(spread('skill', results.map((result) => result.skill)));

  const summits = results.filter((result) => result.endCause === 'summit');
  console.log(`Summit rate: ${((100 * summits.length) / results.length).toFixed(1)}%`);
  if (summits.length > 0) console.log(spread('summit d', summits.map((result) => result.day)));
}
