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
import { passPhases, passUntilMorning } from './time';
import { addTally } from './tally';
import { backpackItem, headlampItem, statRanges, tune } from './tuning';
import { foodCarried, raid } from './camp';
import { partnerBringsRack } from './partners';
import { lootAfterSend } from './loot';

// One checklist line: any of its alternatives, a partner for today, or the gear (a partner who
// brings a rack covers the rack lines).
export function meetsRequirement(state: GameState, requirement: Requirement): boolean {
  if (requirement.anyOf !== undefined && !requirement.anyOf.some((option) => meetsRequirement(state, option))) return false;
  if (requirement.partner === true && state.partnerToday === null) return false;
  if (requirement.item !== undefined && itemCount(state, requirement.item) < (requirement.count ?? 1)) {
    return requirement.rack === true && partnerBringsRack(state);
  }
  return true;
}

// Crags without hours are always open; the ones with hours are daylight only, unless you own a
// headlamp.
export function cragOpen(state: GameState, crag: Crag): boolean {
  if (crag.hours === undefined || crag.hours.includes(state.phase)) return true;
  return itemCount(state, headlampItem) > 0;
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
// `inDark` is the player's choice to climb a closed crag without a headlamp: the send counts,
// but you may be benighted.
export function climbCrag(draft: GameState, cragId: string, bonus: Effect | undefined, inDark: boolean, events: SimEvent[]): void {
  const crag = findCrag(cragId);
  if (crag === undefined) {
    events.push({ type: 'rejected', reason: 'no_crag' });
    return;
  }
  if (crag.locationId !== draft.location) {
    events.push({ type: 'rejected', reason: 'not_here' });
    return;
  }
  if (crag.minSkill !== undefined && draft.stats.skill < crag.minSkill) {
    events.push({ type: 'rejected', reason: 'too_hard' });
    return;
  }
  if (draft.weather.today === 'storm') {
    events.push({ type: 'rejected', reason: 'storm' });
    return;
  }
  const dark = !cragOpen(draft, crag);
  if (dark && !inDark) {
    events.push({ type: 'rejected', reason: 'closed' });
    return;
  }
  if (!crag.needs.every((requirement) => meetsRequirement(draft, requirement))) {
    events.push({ type: 'rejected', reason: 'missing_gear' });
    return;
  }
  leaveSnackBag(draft, events);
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
  lootAfterSend(draft, crag.id, events);
  if (bonus !== undefined) applyEffect(draft, bonus, events);
  if (dark) {
    addTally(draft, 'dark_sends', 1);
    if (chance(draft, tune(draft).darkClimbBenightedChance)) {
      benighted(draft, crag.id, events);
      return;
    }
  }
  passPhases(draft, crag.phaseCost, events);
}

// A dialogue choice can send the same climb (Dee's "watch me toprope this thing" and the like:
// contracts 16). The engine tags it with the speaking npc, which is how we tell it apart from the
// hotspot's own climb_crag here. Unlike the hotspot, a failed dialogue climb should not stop the
// conversation: swallow the rejection (nothing was changed yet; every reject in climbCrag happens
// before any state mutation) and let the dialogue carry on to its next node with no climb.
export function climbCragFromDialogue(draft: GameState, cragId: string, events: SimEvent[]): void {
  const before = events.length;
  climbCrag(draft, cragId, undefined, false, events);
  if (events[before]?.type === 'rejected') events.length = before;
}

// The snack-bag rule: without a backpack (or on a wall, a haul bag) your food waits at the base,
// and the chipmunks and ravens get there first.
export function leaveSnackBag(draft: GameState, events: SimEvent[], carriers: string[] = [backpackItem]): void {
  if (carriers.some((item) => itemCount(draft, item) > 0) || foodCarried(draft).length === 0) return;
  const tuning = tune(draft);
  if (chance(draft, tuning.cragChipmunkChance)) raid(draft, 'chipmunk', pick(draft, foodCarried(draft)), 1, 'crag', events);
  if (foodCarried(draft).length > 0 && chance(draft, tuning.cragRavenChance)) {
    const item = pick(draft, foodCarried(draft));
    raid(draft, 'raven', item, Math.min(tuning.cragRavenTakes, itemCount(draft, item)), 'crag', events);
  }
}

// Stuck on the rock until morning: a cold that replaces the normal night, and at 0 warmth the
// clinic (checkBody ends the run as the first phase passes).
function benighted(draft: GameState, cragId: string, events: SimEvent[]): void {
  const warmthLost = tune(draft).benightedWarmthLoss;
  addTally(draft, 'benighted', 1);
  events.push({ type: 'benighted', crag: cragId, warmthLost });
  changeStat(draft, 'warmth', -warmthLost, events);
  passUntilMorning(draft, events, false);
}
