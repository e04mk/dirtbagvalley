// Headless balance bot: plays many seeded runs of the pure sim and prints a summary.
// Usage: npm run sim -- --strategy hustler --runs 2000 [--seed 1] [--wall nose] [--give sleeping_bag] [--set name=value] [--tune a=1,b=2]
// The wall is not used until M3; M1 reports how skill and money develop over the season.
import { apply, isOver, newRun, score } from '../../src/sim/index';
import type { Action, GameState, SimEvent } from '../../src/sim/types';
import { rngStateFromSeed } from '../../src/sim/rng';
import { walls } from '../../src/data';
import { rollChase } from './chase-model';
import { rollCrux } from './crux-model';
import { newMetrics, recordChase, recordStep } from './metrics';
import { newWallMetrics, recordChecklistDay, recordWallStep } from './wallMetrics';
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
  const wallMetrics = newWallMetrics();
  let rejectionsInARow = 0;
  let steps = 0;
  recordChecklistDay(wallMetrics, state, options.wall);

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
    // Likewise a crux waiting for its result (the mini-game a person would play for real):
    // resolved with the bot's own dice, the way a chase is (crux-model.ts).
    if (state.wall?.pendingCrux) {
      const wall = walls.find((candidate) => candidate.id === state.wall!.wallId)!;
      const crux = state.wall.pendingCrux;
      const roll = rollCrux(state, wall.pitches[crux.pitch], crux, botRng);
      botRng = roll.botRng;
      const result = apply(state, { type: 'crux_result', success: roll.success, quality: roll.quality, placements: roll.placements });
      recordWallStep(wallMetrics, state, result.state, result.events, options.wall);
      state = result.state;
      continue;
    }
    // Checked every tick, not just at the day boundary: the checklist can come together and the
    // wall can be started within the same day (hire, gear up, travel, start), so a once-a-day
    // sample can miss the "ready" moment entirely and undercount it.
    if (state.wall === null) recordChecklistDay(wallMetrics, state, options.wall);
    // On a wall, only climb_pitch, bivy and bail are legal; after repeated rejections (for
    // example no ledge to bivy on) a bail gets unstuck instead of the usual wait, which the wall
    // would just reject too.
    const stuck = rejectionsInARow >= maxRejectionsInARow;
    const fallback: Action = state.wall !== null ? { type: 'bail' } : { type: 'wait' };
    const choice = stuck ? { action: fallback, why: state.wall !== null ? 'bail_stuck' : 'wait' } : strategy(state, options.wall);
    const step = apply(state, choice.action);
    const rejected = step.events.some((event: SimEvent) => event.type === 'rejected');
    rejectionsInARow = rejected ? rejectionsInARow + 1 : 0;
    recordStep(metrics, state, step.state, choice.why, rejected);
    recordWallStep(wallMetrics, state, step.state, step.events, options.wall);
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
    wallMetrics,
    tally: state.tally,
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
