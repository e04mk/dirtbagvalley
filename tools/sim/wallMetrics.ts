// Diagnostics for a run's wall goal, on top of the plain balance numbers (metrics.ts, tally):
// which day the checklist first comes together and which item held it up longest, and — once
// real attempts on the goal wall start — how each one ends, and pitch/crux success rates. Kept
// separate from metrics.ts since it only matters for climbsHigher styles pursuing --wall, and
// from tally (src/sim) since it reads the sim's own events rather than changing what it counts.
import type { GameState, SimEvent } from '../../src/sim/types';
import { walls } from '../../src/data';
import { checklistStatus } from './wallPlan';

export type WallAttemptEnd =
  | 'summit' | 'bail_big_fall' | 'bail_other' | 'clinic_cold' | 'clinic_hunger' | 'clinic_fall' | 'season_end_on_wall';

export type WallAttemptOutcome = { end: WallAttemptEnd; storm: boolean; lastBivyShort: boolean };

export type WallMetrics = {
  checklistReadyDay: number | null;      // first day the checklist (items + partner) was fully met
  lastMissingSeenDay: Record<string, number>; // each item's (or "(partner)") last day still missing
  attempts: WallAttemptOutcome[];        // one entry per real attempt on the goal wall (not training)
  normalPitches: { tries: number; wins: number };
  cruxPitches: { tries: number; wins: number };
  lastBivyShort: boolean;                // rolling: did the most recent bivy come up short on supplies
};

export function newWallMetrics(): WallMetrics {
  return {
    checklistReadyDay: null, lastMissingSeenDay: {}, attempts: [],
    normalPitches: { tries: 0, wins: 0 }, cruxPitches: { tries: 0, wins: 0 }, lastBivyShort: false,
  };
}

// Called once per calendar day (from run.ts, on the day boundary) while the goal isn't started
// yet, so this only ever measures the prep, not an attempt in progress.
export function recordChecklistDay(metrics: WallMetrics, state: GameState, wallId: string): void {
  if (metrics.checklistReadyDay !== null) return;
  const wall = walls.find((candidate) => candidate.id === wallId);
  if (wall === undefined) return;
  const status = checklistStatus(state, wall);
  for (const item of status.missing) metrics.lastMissingSeenDay[item] = state.day;
  if (!status.partnerReady) metrics.lastMissingSeenDay['(partner)'] = state.day;
  if (status.partnerReady && status.missing.length === 0) metrics.checklistReadyDay = state.day;
}

// The item (or "(partner)") that was still missing latest, i.e. the one that held up the
// checklist the longest — null if it was never fully met.
export function lastArrivingItem(metrics: WallMetrics): string | null {
  const entries = Object.entries(metrics.lastMissingSeenDay);
  if (entries.length === 0) return null;
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}

const onGoalWall = (state: GameState, wallId: string): boolean => state.wall !== null && state.wall.wallId === wallId;

// Called after every step (from run.ts) while on the goal wall or just leaving it, watching the
// sim's own events for pitch/crux outcomes and how a real attempt ends — never a training climb
// on a different wall, since that never matches `wallId` here.
export function recordWallStep(metrics: WallMetrics, before: GameState, after: GameState, events: SimEvent[], wallId: string): void {
  if (!onGoalWall(before, wallId) && !onGoalWall(after, wallId)) return;
  const crux = events.find((event) => event.type === 'crux_over');
  if (crux?.type === 'crux_over') {
    metrics.cruxPitches.tries++;
    if (crux.success) metrics.cruxPitches.wins++;
  } else {
    const pitch = events.find((event) => event.type === 'pitch_done');
    if (pitch?.type === 'pitch_done') {
      metrics.normalPitches.tries++;
      if (pitch.success) metrics.normalPitches.wins++;
    }
  }
  const bivy = events.find((event) => event.type === 'bivy');
  if (bivy?.type === 'bivy') metrics.lastBivyShort = bivy.missing.food > 0 || bivy.missing.water > 0;

  const storm = after.weather.today === 'storm';
  if (after.climb.summited && after.over === 'summit') {
    metrics.attempts.push({ end: 'summit', storm, lastBivyShort: metrics.lastBivyShort });
    return;
  }
  if (events.some((event) => event.type === 'bailed')) {
    const end: WallAttemptEnd = crux?.type === 'crux_over' && !crux.success && crux.bigFall ? 'bail_big_fall' : 'bail_other';
    metrics.attempts.push({ end, storm, lastBivyShort: metrics.lastBivyShort });
    return;
  }
  if (after.over === 'clinic' && onGoalWall(before, wallId)) {
    const end: WallAttemptEnd = after.flags['clinic_fall'] ? 'clinic_fall' : after.flags['clinic_cold'] ? 'clinic_cold' : 'clinic_hunger';
    metrics.attempts.push({ end, storm, lastBivyShort: metrics.lastBivyShort });
    return;
  }
  if (after.over === 'season_end' && onGoalWall(before, wallId)) {
    metrics.attempts.push({ end: 'season_end_on_wall', storm, lastBivyShort: metrics.lastBivyShort });
  }
}
