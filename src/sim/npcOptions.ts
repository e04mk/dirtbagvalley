// The menu for the NPC you face: talk, hire them as today's partner, borrow what they lend,
// and give back what you borrowed from them.

import type { ActionOption, GameState } from './types';
import { findItem, findNpc } from './lookup';
import { npcIsHere } from './talk';
import { whyNoPartner } from './partners';
import { whyNoLoan } from './loans';
import { itemCount } from './inventory';

// An option that is enabled when there is no reason against it.
function option(action: ActionOption['action'], label: string, verb: string, reason: string | null): ActionOption {
  return { action, label, verb, enabled: reason === null, reason: reason ?? undefined };
}

export function npcOptions(state: GameState, npcId: string): ActionOption[] {
  const npc = findNpc(npcId);
  if (npc === undefined) return [];
  const options: ActionOption[] = [
    option({ type: 'talk', npc: npcId }, 'action_talk', 'talk', npcIsHere(state, npc) ? null : 'not_here'),
  ];
  if (npc.partner !== undefined) {
    options.push(option({ type: 'hire_partner', npc: npcId }, 'action_hire_partner', 'hire', whyNoPartner(state, npc)));
  }
  for (const lend of npc.lends ?? []) {
    const itemName = findItem(lend.item)?.name ?? lend.item;
    options.push(option({ type: 'borrow', npc: npcId, item: lend.item }, itemName, 'borrow', whyNoLoan(state, npc, lend.item)));
  }
  for (const loan of state.loans.filter((candidate) => candidate.npc === npcId)) {
    const itemName = findItem(loan.item)?.name ?? loan.item;
    const reason = itemCount(state, loan.item) === 0 ? 'no_item' : npcIsHere(state, npc) ? null : 'not_here';
    options.push(option({ type: 'return_item', npc: npcId, item: loan.item }, itemName, 'return', reason));
  }
  return options;
}
