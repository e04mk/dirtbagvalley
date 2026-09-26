// "Why you failed, and what to try next time" on the end screen (docs/contracts.md, end tips).
// The engine reads the run's own EndCause and final GameState, sorts this list by priority
// (highest first, undefined counts as 0, ties keep list order below) and shows the first entry
// whose `cause` (if given) matches and whose `when` (if given) matches the final state - the
// same Condition fields a hotspot uses, just read once against the end of the run:
// minSkill/minDirtbag/minKarma/minMoney against the final stat, hasItem against the final pack,
// flag/notFlag against any flag ever set (including `clinic_cold`/`clinic_hunger`/`clinic_fall`,
// which systems sets right before ending a 'clinic' run - see src/sim/time.ts and wallPitch.ts).

import type { EndTip } from './schema';

export const endTips: EndTip[] = [
  // clinic: cold, hunger or a bad fall - systems tags the state with which one before ending.
  { cause: 'clinic', when: { flag: 'clinic_cold' }, textId: 'tip_clinic_cold', priority: 2 },
  { cause: 'clinic', when: { flag: 'clinic_hunger' }, textId: 'tip_clinic_hunger', priority: 2 },
  { cause: 'clinic', when: { flag: 'clinic_fall' }, textId: 'tip_clinic_fall', priority: 2 },
  { cause: 'clinic', textId: 'tip_clinic_general', priority: 0 },

  // evicted: ranger heat maxed out.
  { cause: 'evicted', when: { minMoney: 1000 }, textId: 'tip_evicted_had_money', priority: 3 },
  { cause: 'evicted', when: { minDirtbag: 25 }, textId: 'tip_evicted_dirtbag', priority: 2 },
  { cause: 'evicted', textId: 'tip_evicted_yosar', priority: 1 },
  { cause: 'evicted', textId: 'tip_evicted_general', priority: 0 },

  // season_end: day 60 came with no summit.
  { cause: 'season_end', when: { minSkill: 50 }, textId: 'tip_season_skilled', priority: 3 },
  { cause: 'season_end', when: { hasItem: 'small_rack' }, textId: 'tip_season_racked', priority: 2 },
  { cause: 'season_end', when: { minKarma: 20 }, textId: 'tip_season_karma', priority: 1 },
  { cause: 'season_end', textId: 'tip_season_general', priority: 0 },

  // summit: point at the next wall by the skill it took to get up this one.
  { cause: 'summit', when: { minSkill: 90 }, textId: 'tip_summit_sea', priority: 3 },
  { cause: 'summit', when: { minSkill: 70 }, textId: 'tip_summit_nose', priority: 2 },
  { cause: 'summit', when: { minSkill: 55 }, textId: 'tip_summit_column', priority: 1 },
  { cause: 'summit', textId: 'tip_summit_general', priority: 0 },
];
