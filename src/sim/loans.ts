// Borrowing gear from other dirtbags: they lend if your karma is good enough, you give it back
// by the due day, and a loan that comes back late crashes your karma and burns the bridge.

import type { GameState, SimEvent } from './types';
import type { Loan as LendOffer, Npc } from '../data/schema';
import { changeStat } from './stats';
import { giveItem, itemCount, takeItem } from './inventory';
import { findNpc } from './lookup';
import { npcIsHere } from './talk';
import { tune } from './tuning';

// Why this NPC won't lend you this item right now, or null if they will.
export function whyNoLoan(state: GameState, npc: Npc, itemId: string): string | null {
  const offer: LendOffer | undefined = (npc.lends ?? []).find((lend) => lend.item === itemId);
  if (offer === undefined) return 'wont_lend';
  if (!npcIsHere(state, npc)) return 'not_here';
  if (state.lendersBurned.includes(npc.id)) return 'wont_lend';
  if (state.loans.some((loan) => loan.npc === npc.id && loan.item === itemId)) return 'already_borrowed';
  if (state.stats.karma < offer.minKarma) return 'not_unlocked';
  return null;
}

export function borrow(draft: GameState, npcId: string, itemId: string, events: SimEvent[]): void {
  const npc = findNpc(npcId);
  const reason = npc === undefined ? 'not_here' : whyNoLoan(draft, npc, itemId);
  if (npc === undefined || reason !== null) {
    events.push({ type: 'rejected', reason: reason ?? 'not_here' });
    return;
  }
  const offer = (npc.lends ?? []).find((lend) => lend.item === itemId)!;
  const dueDay = draft.day + offer.days;
  draft.loans.push({ npc: npcId, item: itemId, dueDay });
  giveItem(draft, itemId, 1, events);
  events.push({ type: 'loan_started', npc: npcId, item: itemId, dueDay });
}

export function returnItem(draft: GameState, npcId: string, itemId: string, events: SimEvent[]): void {
  const index = draft.loans.findIndex((loan) => loan.npc === npcId && loan.item === itemId);
  const npc = findNpc(npcId);
  if (index === -1 || itemCount(draft, itemId) === 0) {
    events.push({ type: 'rejected', reason: 'no_loan' });
    return;
  }
  if (npc === undefined || !npcIsHere(draft, npc)) {
    events.push({ type: 'rejected', reason: 'not_here' });
    return;
  }
  draft.loans.splice(index, 1);
  takeItem(draft, itemId, 1, events);
  changeStat(draft, 'karma', tune(draft).loanReturnKarma, events);
  events.push({ type: 'loan_returned', npc: npcId, item: itemId });
}

// At dawn: every loan past its due day costs karma, and that NPC never lends again.
// You keep the gear; that is the dirtbag part.
export function chargeOverdueLoans(draft: GameState, events: SimEvent[]): void {
  const overdue = draft.loans.filter((loan) => draft.day > loan.dueDay);
  if (overdue.length === 0) return;
  draft.loans = draft.loans.filter((loan) => draft.day <= loan.dueDay);
  for (const loan of overdue) {
    changeStat(draft, 'karma', -tune(draft).loanOverdueKarma, events);
    if (!draft.lendersBurned.includes(loan.npc)) draft.lendersBurned.push(loan.npc);
    events.push({ type: 'loan_overdue', npc: loan.npc, item: loan.item });
  }
}
