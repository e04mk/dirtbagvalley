// Crag climbing: a send raises skill towards the crag's cap with diminishing gains, lowered by
// hunger and hangover, and can turn up booty gear left on the route.

import type { GameState, SimEvent } from './types';
import type { Crag, Requirement } from '../data/schema';
import type { Effect } from './effects';
import { applyEffect } from './effects';
import { changeStat } from './stats';
import { giveItem, itemCount } from './inventory';
import { findCrag } from './lookup';
import { chance, pick } from './rng';
import { passPhases } from './time';
import { addTally } from './tally';
import { statRanges, tune } from './tuning';

// Partners arrive in M2; until then a partner requirement is never met.
export function meetsRequirement(state: GameState, requirement: Requirement): boolean {
  if (requirement.partner === true) return false;
  if (requirement.item !== undefined) return itemCount(state, requirement.item) >= (requirement.count ?? 1);
  return true;
}

// Crags without hours are always open; the ones with hours are daylight only.
export function cragOpen(state: GameState, crag: Crag): boolean {
  return crag.hours === undefined || crag.hours.includes(state.phase);
}

// How much one send teaches you right now. It is 0 at or above the cap.
export function cragSkillGain(state: GameState, crag: Crag): number {
  const room = crag.skillCap - state.stats.skill;
  if (room <= 0) return 0;
  const tuning = tune(state);
  const hungerOver = Math.max(0, state.stats.hunger - tuning.hungerPenaltyFrom);
  const hungerRange = statRanges.hunger.max - tuning.hungerPenaltyFrom;
  const hungerFactor = 1 - (hungerOver / hungerRange) * tuning.hungerPenaltyAtMax;
  const hangoverFactor = Math.max(0, 1 - state.stats.hangover * tuning.hangoverPenaltyPerLevel);
  const gain = Math.round(room * tuning.cragGainRate * hungerFactor * hangoverFactor);
  // Always learn a little while below the cap, but never go past it.
  return Math.min(room, Math.max(1, gain));
}

// `bonus` is the hotspot action's own effect (for example dirtbag points for soloing it).
export function climbCrag(draft: GameState, cragId: string, bonus: Effect | undefined, events: SimEvent[]): void {
  const crag = findCrag(cragId);
  if (crag === undefined) {
    events.push({ type: 'rejected', reason: 'no_crag' });
    return;
  }
  if (crag.locationId !== draft.location) {
    events.push({ type: 'rejected', reason: 'not_here' });
    return;
  }
  if (!cragOpen(draft, crag)) {
    events.push({ type: 'rejected', reason: 'closed' });
    return;
  }
  if (!crag.needs.every((requirement) => meetsRequirement(draft, requirement))) {
    events.push({ type: 'rejected', reason: 'missing_gear' });
    return;
  }
  const gain = cragSkillGain(draft, crag);
  changeStat(draft, 'skill', gain, events);
  changeStat(draft, 'hunger', tune(draft).cragHunger, events);
  events.push({ type: 'climbed', crag: crag.id, skillGained: gain });
  addTally(draft, `sends_${crag.id}`, 1);

  const bootyList = crag.booty ?? [];
  if (bootyList.length > 0 && chance(draft, crag.bootyChance)) {
    const booty = pick(draft, bootyList);
    giveItem(draft, booty, 1, events);
    addTally(draft, 'booty_found', 1);
  }
  if (bonus !== undefined) applyEffect(draft, bonus, events);
  passPhases(draft, crag.phaseCost, events);
}
