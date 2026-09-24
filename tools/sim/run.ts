// Headless balance bot: plays many seeded runs of the pure sim and prints a summary.
// Usage: npm run sim -- --wall nose --runs 2000 [--seed 1] [--strategy waiter]
// M0: only a smoke test with a trivial strategy; real strategies arrive with the walls in M3.
import { apply, isOver, newRun, score } from '../../src/sim/index';
import type { GameState } from '../../src/sim/types';
import { parseOptions } from './options';
import { strategies } from './strategies';
import { printSummary, type RunResult } from './summary';

// A run can never need more steps than this; hitting it means the sim is stuck.
const maxStepsPerRun = 2000;

function playOneRun(seed: number, strategyName: string, wall: string): RunResult {
  const strategy = strategies[strategyName];
  let state: GameState = newRun(seed);
  let steps = 0;
  while (isOver(state) === null && steps < maxStepsPerRun) {
    state = apply(state, strategy(state, wall)).state;
    steps++;
  }
  return {
    seed,
    endCause: isOver(state) ?? 'stuck',
    day: state.day,
    total: score(state).total,
    skill: state.stats.skill,
  };
}

function main(): void {
  const options = parseOptions(process.argv.slice(2));
  if (!(options.strategy in strategies)) {
    console.error(`Unknown strategy "${options.strategy}". Known: ${Object.keys(strategies).join(', ')}`);
    process.exit(1);
  }
  const started = Date.now();
  const results: RunResult[] = [];
  for (let index = 0; index < options.runs; index++) {
    results.push(playOneRun(options.seed + index, options.strategy, options.wall));
  }
  printSummary(options, results, Date.now() - started);
  // A stuck run is a sim bug, so the bot fails loudly for scripts and CI.
  if (results.some((result) => result.endCause === 'stuck')) process.exit(2);
}

main();
