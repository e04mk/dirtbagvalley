// Headless balance bot: plays many seeded runs of the pure sim and prints a summary.
// Usage: npm run sim -- --strategy hustler --runs 2000 [--seed 1] [--wall nose] [--give sleeping_bag] [--set name=value] [--tune a=1,b=2]
// The wall is not used until M3; M1 reports how skill and money develop over the season.
import { apply, isOver, newRun, score } from '../../src/sim/index';
import type { Action, GameState, SimEvent } from '../../src/sim/types';
import { rngStateFromSeed } from '../../src/sim/rng';
import { rollChase } from './chase-model';
import { newMetrics, recordChase, recordStep } from './metrics';
import { parseOptions, type BotOptions } from './options';
import { strategies, type Strategy } from './strategies';
import { printSummary, type DaySnapshot, type RunResult } from './summary';

// A run can never need more steps than this; hitting it means the bot or the sim is stuck.
const maxStepsPerRun = 5000;
// After this many rejected actions in a row the bot lets a phase pass instead.
const maxRejectionsInARow = 3;

function snapshot(state: GameState): DaySnapshot {
  return { day: state.day, skill: state.stats.skill, money: state.stats.money, hunger: state.stats.hunger, warmth: state.stats.warmth, heat: state.stats.heat };
}

function playOneRun(seed: number, strategy: Strategy, options: BotOptions): RunResult {
  let state: GameState = newRun(seed, options.tuning);
  for (const item of options.give) state = apply(state, { type: 'debug_give', item, n: 1 }).state;
  // The bot's own dice for chases, seeded apart from the game's RNG.
  let botRng = rngStateFromSeed(seed ^ 0x5eed);
  const days: DaySnapshot[] = [snapshot(state)];
  const metrics = newMetrics();
  let rejectionsInARow = 0;
  let steps = 0;

  while (isOver(state) === null && steps < maxStepsPerRun) {
    steps++;
    // A chase must be answered before anything else.
    if (state.chase) {
      const roll = rollChase(state, state.chase.difficulty, botRng);
      botRng = roll.botRng;
      const after = apply(state, { type: 'chase_result', success: roll.success, quality: roll.quality }).state;
      recordChase(metrics, state, after, roll.success);
      state = after;
      continue;
    }
    const choice = rejectionsInARow >= maxRejectionsInARow ? { action: { type: 'wait' } as Action, why: 'wait' } : strategy(state);
    const step = apply(state, choice.action);
    const rejected = step.events.some((event: SimEvent) => event.type === 'rejected');
    rejectionsInARow = rejected ? rejectionsInARow + 1 : 0;
    recordStep(metrics, state, step.state, choice.why, rejected);
    if (step.state.day !== state.day) days.push(snapshot(step.state));
    state = step.state;
  }
  return {
    seed,
    endCause: isOver(state) ?? 'stuck',
    day: state.day,
    total: score(state).total,
    skill: state.stats.skill,
    money: state.stats.money,
    collapses: state.collapses,
    days,
    metrics,
  };
}

function main(): void {
  const options = parseOptions(process.argv.slice(2));
  const strategy = strategies[options.strategy];
  if (!strategy) {
    console.error(`Unknown strategy "${options.strategy}". Known: ${Object.keys(strategies).join(', ')}`);
    process.exit(1);
  }
  const started = Date.now();
  const results: RunResult[] = [];
  for (let index = 0; index < options.runs; index++) {
    results.push(playOneRun(options.seed + index, strategy, options));
  }
  printSummary(options, results, Date.now() - started);
  // A stuck run is a bug, so the bot fails loudly for scripts and CI.
  if (results.some((result) => result.endCause === 'stuck')) process.exit(2);
}

main();
