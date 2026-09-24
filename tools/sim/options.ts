// Reads the balance bot's command-line flags (--wall, --runs, --seed, --strategy, --give, --set, --tune).
import { defaultTuning } from '../../src/sim/tuning';

export type BotOptions = {
  wall: string;
  runs: number;
  seed: number;        // the first seed; run i uses seed + i
  strategy: string;
  give: string[];      // what-if: items added at the start of every run (--give sleeping_bag)
  tuning: Record<string, number>; // what-if: tuning.ts values for every run (--set nightWarmthLossBase=24)
};

const defaults: BotOptions = { wall: 'washington_column', runs: 200, seed: 1, strategy: 'hustler', give: [], tuning: {} };

export function parseOptions(args: string[]): BotOptions {
  const options = { ...defaults, give: [...defaults.give], tuning: { ...defaults.tuning } };
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (value === undefined) throw new Error(`Missing value after ${flag}`);
    if (flag === '--wall') options.wall = value;
    else if (flag === '--strategy') options.strategy = value;
    else if (flag === '--give') options.give.push(value);
    else if (flag === '--set' || flag === '--tune') {
      // --set takes one name=value, --tune a comma list of them; both override tuning.ts.
      for (const pair of value.split(',')) {
        const [name, number] = pair.split('=');
        if (!(name in defaultTuning)) throw new Error(`${flag}: "${name}" is not a tuning.ts value`);
        if (number === undefined || Number.isNaN(Number(number))) throw new Error(`${flag} ${pair}: expected name=number`);
        options.tuning[name] = Number(number);
      }
    }
    else if (flag === '--runs') options.runs = Number(value);
    else if (flag === '--seed') options.seed = Number(value);
    else throw new Error(`Unknown flag ${flag}`);
  }
  if (!(Number.isInteger(options.runs) && options.runs > 0)) throw new Error('--runs must be a whole number above 0');
  if (!Number.isInteger(options.seed)) throw new Error('--seed must be a whole number');
  return options;
}
