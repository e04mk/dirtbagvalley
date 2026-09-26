// Getting higher than Swan Slab (M2): pick the crag worth climbing today, then line up what it
// needs: meet and hire a partner, borrow missing gear, and give loans back before they're due.
import { checkCondition } from '../../src/sim/index';
import type { GameState } from '../../src/sim/types';
import { crags, dialogues, npcs, walls } from '../../src/data';
import type { Crag, Effect, Npc, Requirement } from '../../src/data';
import type { Choice } from './planner';

// Crags stop teaching near the cap, so the bot moves on when this close to it. Sea of Dreams
// needs the cap itself (minSkill 85 on Astroman's own skillCap 85), so a margin that always
// stops training 2 short would make Sea unreachable by ordinary crag climbing; when the run's
// goal wall needs skill this close to the top crag's cap, train all the way to the real cap.
const capMargin = 2;

export function marginFor(wallId?: string): number {
  const target = wallId ? walls.find((wall) => wall.id === wallId) : undefined;
  const maxCragCap = Math.max(...crags.map((crag) => crag.skillCap));
  return target && target.minSkill >= maxCragCap - capMargin ? 0 : capMargin;
}

function count(state: GameState, itemId: string): number {
  return state.items[itemId] ?? 0;
}

export function npcHere(state: GameState, npc: Npc): boolean {
  return (npc.places ?? []).some((place) => place.location === state.location && checkCondition(state, place.when));
}

// Where an NPC can be found right now (their first place whose `when` holds).
export function whereIs(state: GameState, npc: Npc): string | null {
  return (npc.places ?? []).find((place) => checkCondition(state, place.when))?.location ?? null;
}

function partnerBringsRack(state: GameState): boolean {
  return npcs.find((npc) => npc.id === state.partnerToday)?.partner?.bringsRack === true;
}

const rackItems = ['small_rack', 'cams'];

// Does one checklist line hold now? (Mirrors the sim: anyOf, partner, gear or a partner's rack.)
function holds(state: GameState, need: Requirement): boolean {
  if (need.anyOf && !need.anyOf.some((option) => holds(state, option))) return false;
  if (need.partner && state.partnerToday === null) return false;
  if (need.item && count(state, need.item) < (need.count ?? 1)) {
    return rackItems.includes(need.item) && partnerBringsRack(state);
  }
  return true;
}

// Someone who will lend this item to us now (karma high enough, not burned, not already out).
export function lenderFor(state: GameState, itemId: string): Npc | null {
  return npcs.find((npc) => (npc.lends ?? []).some((loan) => loan.item === itemId && state.stats.karma >= loan.minKarma)
    && !state.lendersBurned.includes(npc.id) && !state.loans.some((loan) => loan.npc === npc.id && loan.item === itemId)
    && whereIs(state, npc) !== null) ?? null;
}

// A partner we could hire today: unlocked (or unlockable by talking) and a demand we can meet.
// `requireTier` picks only a 'top' partner (the hardest walls need one); without it, today's
// partner (if any) is kept rather than switched, same as the crag path always did.
export function partnerAvailable(state: GameState, requireTier?: 'top'): Npc | null {
  if (state.partnerToday !== null) {
    const current = npcs.find((npc) => npc.id === state.partnerToday) ?? null;
    if (current && (requireTier === undefined || current.partner?.tier === requireTier)) return current;
    if (requireTier === undefined) return current;
    // Today's partner doesn't meet the tier a wall needs; look for someone who does, below.
  }
  return npcs.find((npc) => {
    const partner = npc.partner;
    if (!partner || whereIs(state, npc) === null) return false;
    if (requireTier !== undefined && partner.tier !== requireTier) return false;
    const { flag, ...rest } = partner.unlock;
    if (!checkCondition(state, rest)) return false;
    if (flag && !state.flags[flag] && !meetingFor(state, npc)) return false;
    const money = -(partner.demand.money ?? 0);
    const items = (partner.demand.take ?? []).every((wanted) => count(state, wanted.item) >= wanted.n);
    return state.stats.money >= money && items;
  }) ?? null;
}

// A dialogue choice that sets this partner's unlock flag and that we can take now.
export function meetingFor(state: GameState, npc: Npc): { effect: Effect } | null {
  const flag = npc.partner?.unlock.flag;
  if (!flag) return null;
  for (const dialogue of dialogues) {
    for (const node of Object.values(dialogue.nodes)) {
      for (const choice of node.choices ?? []) {
        if (choice.effect?.setFlag !== flag || !checkCondition(state, choice.when)) continue;
        if ((choice.effect.take ?? []).some((wanted) => count(state, wanted.item) < wanted.n)) continue;
        return { effect: choice.effect };
      }
    }
  }
  return null;
}

// Can this need be met today, by what we carry, a loan or a partner?
function reachable(state: GameState, need: Requirement): boolean {
  if (holds(state, need)) return true;
  if (need.anyOf) return need.anyOf.some((option) => reachable(state, option));
  if (need.partner) return partnerAvailable(state) !== null;
  if (need.item && lenderFor(state, need.item)) return true;
  if (need.item && rackItems.includes(need.item)) return partnerAvailable(state)?.partner?.bringsRack === true;
  return false;
}

// The crag worth climbing today: the highest cap still teaching, open now, reachable today.
export function targetCrag(state: GameState, wallId?: string): Crag | null {
  const margin = marginFor(wallId);
  const teaching = crags.filter((crag) => state.stats.skill < crag.skillCap - margin
    && state.stats.skill >= (crag.minSkill ?? 0)
    && (crag.hours ?? ['morning', 'afternoon']).includes(state.phase)
    && crag.needs.every((need) => reachable(state, need)))
    .sort((a, b) => b.skillCap - a.skillCap);
  return teaching[0] ?? null;
}

// Items a crag still lacks that we could buy (for the shopping list), cheapest options first.
export function gearToBuy(state: GameState): string[] {
  const next = [...crags].sort((a, b) => a.skillCap - b.skillCap).find((crag) => state.stats.skill < crag.skillCap - capMargin
    && state.stats.skill >= (crag.minSkill ?? 0)
    && !crag.needs.every((need) => reachable(state, need)));
  if (!next) return [];
  const missing: string[] = [];
  const collect = (need: Requirement) => {
    if (reachable(state, need)) return;
    if (need.item) missing.push(need.item);
    if (need.anyOf) need.anyOf.forEach(collect);
  };
  next.needs.forEach(collect);
  return missing;
}

type Mover = (state: GameState, locationId: string) => Choice;

// The next step towards a send at the target crag, or null when there's nothing to climb.
export function climbingStep(state: GameState, goTo: Mover, wallId?: string): Choice | null {
  const crag = targetCrag(state, wallId);
  if (!crag) return null;
  for (const need of crag.needs) {
    if (holds(state, need)) continue;
    const options = need.anyOf ?? [need];
    // Prefer borrowing an item, then a partner.
    const lendable = options.find((option) => option.item && lenderFor(state, option.item));
    if (lendable?.item) {
      const lender = lenderFor(state, lendable.item)!;
      if (!npcHere(state, lender)) return goTo(state, whereIs(state, lender)!);
      return { action: { type: 'borrow', npc: lender.id, item: lendable.item }, why: `borrow_${lendable.item}` };
    }
    const partner = partnerAvailable(state);
    if (partner && state.partnerToday === null) {
      if (!npcHere(state, partner)) return goTo(state, whereIs(state, partner)!);
      const flag = partner.partner!.unlock.flag;
      const meeting = flag && !state.flags[flag] ? meetingFor(state, partner) : null;
      if (meeting) return { action: { type: 'effect', effect: meeting.effect }, why: `meet_${partner.id}` };
      return { action: { type: 'hire_partner', npc: partner.id }, why: `partner_${partner.id}` };
    }
  }
  const at = crag.locationId ?? crag.id;
  if (state.location !== at) return goTo(state, at);
  return { action: { type: 'climb_crag', crag: crag.id }, why: `climb_${crag.id}` };
}

// Loans go back the day before they're due, whenever the lender is here. `keep` (a wall goal's
// checklist items, from wallPlan.ts) is skipped: being overdue only costs a one-time karma hit
// and burns that lender (src/sim/loans.ts, chargeOverdueLoans), it never reclaims the item, so
// giving a wall item back on schedule would just force it to be re-borrowed — and if that keeps
// happening every few days while the rest of the checklist is still being gathered, the checklist
// can never hold still long enough to start the wall.
export function returnLoan(state: GameState, keep: string[] = []): Choice | null {
  const loan = state.loans.find((candidate) => candidate.dueDay - state.day <= 1 && !keep.includes(candidate.item));
  if (!loan) return null;
  const lender = npcs.find((npc) => npc.id === loan.npc);
  if (!lender || !npcHere(state, lender) || count(state, loan.item) === 0) return null;
  return { action: { type: 'return_item', npc: loan.npc, item: loan.item }, why: 'return_loan' };
}
