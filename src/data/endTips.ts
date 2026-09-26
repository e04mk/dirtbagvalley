// "Why you failed, and what to try next time" on the end screen (docs/contracts.md, end tips).
// The engine reads the run's own EndCause and final GameState, sorts this list by priority
// (highest first, undefined counts as 0, ties keep list order below) and shows the first entry
// whose `cause` (if given) matches and whose `when` (if given) matches the final state - the
// same Condition fields a hotspot uses, just read once against the end of the run:
// minSkill/minDirtbag/minKarma/minMoney against the final stat, hasItem against the final pack,
// flag/notFlag against any flag ever set. There is no "not hasItem", so the more specific tips
// below use ownership as a positive signal (a clinic death with a warm bag on your back was
// probably hunger, not cold) rather than trying to prove an absence.

import type { EndTip } from './schema';

export const endTips: EndTip[] = [
  // clinic: cold or hunger, and the sim does not record which - so read the final pack for a clue.
  { cause: 'clinic', when: { hasItem: 'sleeping_bag' }, textId: 'tip_clinic_bag_hunger', priority: 4 },
  { cause: 'clinic', when: { hasItem: 'cheapo_bag' }, textId: 'tip_clinic_cheapo_hunger', priority: 3 },
  { cause: 'clinic', when: { hasItem: 'backpack' }, textId: 'tip_clinic_backpack', priority: 2 },
  { cause: 'clinic', textId: 'tip_clinic_campfire', priority: 1 },
  { cause: 'clinic', textId: 'tip_clinic_cold', priority: 0 },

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
