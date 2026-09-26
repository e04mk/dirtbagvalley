// Prints the M3 big-wall balance targets from TASK.md section 9 for the run's --wall goal:
// summit rate and the days-to-summit distribution, checked against Washington Column (12-18),
// the Nose (22-28) and Sea of Dreams (under 10% for a strong strategy), plus what it cost to get
// there (attempts, bails, falls) so a miss can be traced to a cause.
import type { RunResult } from './summary';
import { lastArrivingItem } from './wallMetrics';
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

  printWallDiagnosis(results);
}

// Why summits are rare: when the checklist first comes together (and what held it up), and once
// a real attempt starts, how it ends and how often pitches and cruxes go clean.
function printWallDiagnosis(results: RunResult[]): void {
  const ready = results.filter((result) => result.wallMetrics.checklistReadyDay !== null);
  console.log(`  Checklist ready: ${percent(ready.length, results.length)} of runs` +
    (ready.length > 0 ? `, ${spread('day', ready.map((result) => result.wallMetrics.checklistReadyDay ?? 0))}` : ''));
  const lastItems: Record<string, number> = {};
  for (const result of ready) {
    const item = lastArrivingItem(result.wallMetrics);
    if (item !== null) lastItems[item] = (lastItems[item] ?? 0) + 1;
  }
  const byCount = Object.entries(lastItems).sort((a, b) => b[1] - a[1]);
  if (byCount.length > 0) {
    console.log(`  Last item to arrive: ${byCount.map(([item, n]) => `${item} (${percent(n, ready.length)})`).join(', ')}`);
  }

  const attempts = results.flatMap((result) => result.wallMetrics.attempts);
  if (attempts.length > 0) {
    const endCounts: Record<string, number> = {};
    for (const attempt of attempts) endCounts[attempt.end] = (endCounts[attempt.end] ?? 0) + 1;
    console.log(`  Of ${attempts.length} real attempts, how they end: ` +
      Object.entries(endCounts).map(([end, n]) => `${end} ${percent(n, attempts.length)}`).join(', '));
    const nonSummits = attempts.filter((attempt) => attempt.end !== 'summit');
    const inStorm = nonSummits.filter((attempt) => attempt.storm);
    const shortOnSupply = nonSummits.filter((attempt) => attempt.lastBivyShort);
    console.log(`  Of the ${nonSummits.length} non-summits: ${percent(inStorm.length, nonSummits.length)} happened in a storm, ` +
      `${percent(shortOnSupply.length, nonSummits.length)} came after a bivy that ran short on food or water`);
  }
  const normal = results.reduce((sum, result) => ({
    tries: sum.tries + result.wallMetrics.normalPitches.tries, wins: sum.wins + result.wallMetrics.normalPitches.wins,
  }), { tries: 0, wins: 0 });
  const crux = results.reduce((sum, result) => ({
    tries: sum.tries + result.wallMetrics.cruxPitches.tries, wins: sum.wins + result.wallMetrics.cruxPitches.wins,
  }), { tries: 0, wins: 0 });
  console.log(`  Pitch success: normal ${percent(normal.wins, normal.tries)} (${normal.tries} tries), ` +
    `crux ${percent(crux.wins, crux.tries)} (${crux.tries} tries)`);
}
