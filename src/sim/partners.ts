// Partners for the day: an NPC climbs with you if their unlock condition holds and you meet
// their demand (Nigel wants a pint). Dawn sends them home again.

import type { GameState, SimEvent } from './types';
import type { Npc } from '../data/schema';
import { applyEffect, checkCondition } from './effects';
import { findNpc } from './lookup';
import { hasItem } from './inventory';
import { npcIsHere } from './talk';
import { addTally } from './tally';

// Why this NPC won't climb with you today, or null if they will.
export function whyNoPartner(state: GameState, npc: Npc): string | null {
  const partner = npc.partner;
  if (partner === undefined) return 'not_a_partner';
  if (!npcIsHere(state, npc)) return 'not_here';
  if (state.partnerToday === npc.id) return 'already_partner';
  if (!checkCondition(state, partner.unlock)) return 'not_unlocked';
  // The demand has to be met in full: money you have, items you carry.
  if ((partner.demand.money ?? 0) < 0 && state.stats.money < -(partner.demand.money ?? 0)) return 'no_money';
  if ((partner.demand.take ?? []).some((wanted) => !hasItem(state, wanted.item))) return 'demand_unmet';
  return null;
}

export function hirePartner(draft: GameState, npcId: string, events: SimEvent[]): void {
  const npc = findNpc(npcId);
  const reason = npc === undefined ? 'not_here' : whyNoPartner(draft, npc);
  if (npc === undefined || npc.partner === undefined || reason !== null) {
    events.push({ type: 'rejected', reason: reason ?? 'not_here' });
    return;
  }
  applyEffect(draft, npc.partner.demand, events);
  draft.partnerToday = npcId;
  addTally(draft, `partner_${npcId}`, 1);
  events.push({ type: 'partner_hired', npc: npcId });
}

// True if today's partner brings their own rack.
export function partnerBringsRack(state: GameState): boolean {
  if (state.partnerToday === null) return false;
  return findNpc(state.partnerToday)?.partner?.bringsRack === true;
}
