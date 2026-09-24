// The Dubbelmoral-style score: Dirtbag + Karma + Climbing (TASK.md 3.12), with the parts shown
// separately so the end screen can tell the story of the run.

import type { GameState, ScoreBreakdown } from './types';
import { currentArea } from './lookup';
import { tune } from './tuning';

export function score(state: GameState): ScoreBreakdown {
  const climb = state.climb;
  const tuning = tune(state);
  const skill = state.stats.skill * tuning.scoreSkillWeight;
  const pitches = climb.pitchesClimbed * tuning.scorePitchWeight;
  const summit = climb.summited ? tuning.scoreSummitBonus * climb.multiplier : 0;
  // Days you didn't need only count if you made it to the top.
  const daysLeft = climb.summited ? (currentArea().seasonDays - state.day) * tuning.scoreDayLeftWeight : 0;
  const fines = -Math.floor(state.fines / 100) * tuning.scorePointsPerFineDollar;
  const climbing = Math.max(0, skill + pitches + summit + daysLeft + fines);

  const story = Object.entries(state.tally)
    .map(([id, count]) => ({ id, count }))
    .filter((line) => line.count > 0)
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));

  return {
    dirtbag: state.stats.dirtbag,
    karma: state.stats.karma,
    climbing,
    total: state.stats.dirtbag + state.stats.karma + climbing,
    climbingParts: { skill, pitches, summit, daysLeft, fines },
    story,
  };
}
