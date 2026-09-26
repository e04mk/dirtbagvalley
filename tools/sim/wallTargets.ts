// Prints the M3 big-wall balance targets from TASK.md section 9 for the run's --wall goal:
// summit rate and the days-to-summit distribution, checked against Washington Column (12-18),
// the Nose (22-28) and Sea of Dreams (under 10% for a strong strategy), plus what it cost to get
// there (attempts, bails, falls) so a miss can be traced to a cause.
import type { RunResult } from './summary';
import { mean, spread } from './numbers';

function percent(part: number, whole: number): string {
  return `${((100 * part) / Math.max(1, whole)).toFixed(1)}%`;
}

function tallySum(results: RunResult[], key: string): number {
  return results.reduce((sum, result) => sum + (result.tally[key] ?? 0), 0);
}

export function printWallTargets(results: RunResult[], wallId: string): void {
  const summited = results.filter((result) => (result.tally[`summit_${wallId}`] ?? 0) > 0);
  console.log(`Wall goal "${wallId}" (TASK.md 9):`);
  console.log(`  Summited: ${percent(summited.length, results.length)} of runs`);
  if (summited.length > 0) console.log('  ' + spread('day summited', summited.map((result) => result.day)));

  const attempted = results.filter((result) => (result.tally[`wall_attempt_${wallId}`] ?? 0) > 0);
  console.log(`  Started this wall: ${percent(attempted.length, results.length)} of runs, ` +
    `mean ${mean(attempted.map((result) => result.tally[`wall_attempt_${wallId}`] ?? 0)).toFixed(2)} attempts`);

  // A run that started some OTHER wall first spent its spare attempt training for the skill
  // this one needs (only Sea of Dreams should ever show this).
  const trainedElsewhere = results.filter((result) =>
    Object.keys(result.tally).some((key) => key.startsWith('wall_attempt_') && key !== `wall_attempt_${wallId}` && (result.tally[key] ?? 0) > 0));
  if (trainedElsewhere.length > 0) console.log(`  Trained on another wall first: ${percent(trainedElsewhere.length, results.length)} of runs`);

  console.log(`  Bails: ${(tallySum(results, 'bails') / results.length).toFixed(2)} per run, ` +
    `crux falls: ${(tallySum(results, 'crux_falls') / results.length).toFixed(2)}, ` +
    `big falls: ${(tallySum(results, 'big_falls') / results.length).toFixed(2)}, ` +
    `bivies: ${(tallySum(results, 'bivies') / results.length).toFixed(2)}`);
}
