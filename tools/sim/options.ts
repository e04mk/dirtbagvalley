// Reads the balance bot's command-line flags (--wall, --runs, --seed, --strategy).

export type BotOptions = {
  wall: string;
  runs: number;
  seed: number;        // the first seed; run i uses seed + i
  strategy: string;
};

const defaults: BotOptions = { wall: 'washington_column', runs: 200, seed: 1, strategy: 'waiter' };

export function parseOptions(args: string[]): BotOptions {
  const options = { ...defaults };
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (value === undefined) throw new Error(`Missing value after ${flag}`);
    if (flag === '--wall') options.wall = value;
    else if (flag === '--strategy') options.strategy = value;
    else if (flag === '--runs') options.runs = Number(value);
    else if (flag === '--seed') options.seed = Number(value);
    else throw new Error(`Unknown flag ${flag}`);
  }
  if (!(Number.isInteger(options.runs) && options.runs > 0)) throw new Error('--runs must be a whole number above 0');
  if (!Number.isInteger(options.seed)) throw new Error('--seed must be a whole number');
  return options;
}
