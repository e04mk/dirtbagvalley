// The wall phase for the bot (M3 wave C): once a Style climbs higher and no crag still teaches,
// it works toward the season's goal wall (--wall). Sea of Dreams needs more skill than any crag
// gives, so when the goal is still out of reach the bot trains on the hardest wall it already
// qualifies for instead: climbing its cruxes for the skill, then bailing before the last pitch so
// the attempt can't summit the wrong wall. It spends its one spare attempt this way at most once,
// keeping the rest for the real goal. Readiness and the checklist reuse the real sim checks
// (whyCantStartWall, meetsWallRequirement's shape) so the bot can't plan something the game would
// reject; resolving a crux itself happens centrally in run.ts, like a chase.
import { checkCondition, whyCantStartWall } from '../../src/sim/index';
import type { GameState } from '../../src/sim/types';
import { area, crags, npcs, walls } from '../../src/data';
import type { Npc, Requirement, Wall } from '../../src/data';
import { partnerBringsRack } from '../../src/sim/partners';
import { canBivyHere } from '../../src/sim/wallRules';
import { defaultTuning } from '../../src/sim/tuning';
import type { Choice } from './planner';
import * as world from './world';
import { lenderFor, marginFor, meetingFor, npcHere, partnerAvailable, whereIs } from './climbPlan';

type Mover = (state: GameState, locationId: string) => Choice;

const moneyReserve = 100; // cents kept back so wall shopping never spends the last dime
const supplyItemIds = ['wall_food', 'water_jug'];
// The bear box (src/sim/camp.ts's stash/unstash) only holds food-kind items, so only wall_food
// can go in it; water_jug (kind 'water') isn't food and the sim rejects stashing it. It's also
// never at risk: nightRaids only ever picks from foodCarried, which is food-kind items too.
const boxableSupplyItemIds = ['wall_food'];

function count(state: GameState, itemId: string): number {
  return state.items[itemId] ?? 0;
}

function stashedCount(state: GameState, itemId: string): number {
  return state.bearBox[itemId] ?? 0;
}

function isSupply(itemId: string): boolean {
  return supplyItemIds.includes(itemId);
}

function partnerDef(state: GameState): Npc['partner'] {
  return npcs.find((npc) => npc.id === state.partnerToday)?.partner;
}

// Mirrors src/sim/wallRules.ts's meetsWallRequirement: a partner's gear or speed can cover a
// line, otherwise it's a plain count in the pack (with a rack line covered by a partner who
// brings one). Supplies also count what's sitting safely in the bear box, not just what's
// carried: the plan is to box them the moment they're bought and only bring them back out once
// nothing else is missing (see prepStep), so the checklist should see them as already secured.
function wallNeedMet(state: GameState, need: Requirement, partner: Npc['partner']): boolean {
  if (need.anyOf !== undefined) return need.anyOf.some((option) => wallNeedMet(state, option, partner));
  if (need.partner === true && state.partnerToday === null) return false;
  if (need.item !== undefined) {
    if ((partner?.wallCovers ?? []).includes(need.item)) return true;
    if (isSupply(need.item)) {
      const needed = Math.max(0, (need.count ?? 1) - (partner?.wallDaysSaved ?? 0) * 2);
      return count(state, need.item) + stashedCount(state, need.item) >= needed;
    }
    if (count(state, need.item) < (need.count ?? 1)) return need.rack === true && partnerBringsRack(state);
  }
  return true;
}

function collectMissing(state: GameState, wall: Wall, partner: Npc['partner']): string[] {
  const missing: string[] = [];
  const visit = (need: Requirement) => {
    if (wallNeedMet(state, need, partner)) return;
    if (need.item !== undefined) missing.push(need.item);
    if (need.anyOf !== undefined) need.anyOf.forEach(visit);
  };
  wall.needs.forEach(visit);
  return [...new Set(missing)];
}

// Every item id the checklist ever mentions, met or not (unlike collectMissing, which only lists
// what's still outstanding). planner.ts uses this to tell returnLoan which borrowed items are
// spoken for by the wall goal, so its everyday "give it back before it's due" habit (climbPlan.ts,
// a good idea for ordinary crag gear) doesn't hand back a wall item mid-checklist: it would just
// have to be re-borrowed, and if that happens every few days the checklist can never hold still
// long enough to start the wall.
export function wallChecklistItemIds(wall: Wall): string[] {
  const ids: string[] = [];
  const visit = (need: Requirement) => {
    if (need.item !== undefined) ids.push(need.item);
    if (need.anyOf !== undefined) need.anyOf.forEach(visit);
  };
  wall.needs.forEach(visit);
  return [...new Set(ids)];
}

// Borrow what we can (free), then buy the cheapest of what's left, travelling for it if it isn't
// sold anywhere the bot already passes through (the Mountain Shop, for most of this gear).
function gearStep(state: GameState, wall: Wall, goTo: Mover): Choice | null {
  const missing = collectMissing(state, wall, partnerDef(state));
  for (const item of missing) {
    const lender = lenderFor(state, item);
    if (lender === null) continue;
    if (!npcHere(state, lender)) return goTo(state, whereIs(state, lender)!);
    return { action: { type: 'borrow', npc: lender.id, item }, why: `borrow_wall_${item}` };
  }
  const priced = missing
    .map((item) => ({ item, offer: world.offerAnywhere(state, item) }))
    .filter((entry): entry is { item: string; offer: NonNullable<typeof entry.offer> } => entry.offer !== null)
    .sort((a, b) => a.offer.price - b.offer.price);
  for (const { item, offer } of priced) {
    if (state.stats.money < offer.price + moneyReserve) continue;
    if (state.location !== offer.store.locationId) return goTo(state, offer.store.locationId);
    if (!offer.store.hours.includes(state.phase)) continue;
    return { action: { type: 'buy', store: offer.store.id, item }, why: `buy_wall_${item}` };
  }
  return null;
}

// Picking whoever's simply available (partnerAvailable, the everyday crag-partner logic) means
// always landing on the same person: `npcs.find` returns the first eligible one in file order,
// with no regard for what the wall still needs. For an aid wall that can leave real gaps
// unfillable — big_walt's wallCovers strikes aiders, ascenders and a haul bag off the checklist
// in one hire, where a generic partner leaves the bot buying or borrowing each of those the hard
// way (a single ascenders loan is capped at one, and a second pair costs more than an early-game
// bag ever holds). So before anyone's hired today, this scores every eligible partner by how much
// buying their wallCovers items would otherwise cost (not just how many lines they close — a
// partner covering one $75 item beats one covering two $5 items), and picks the best match; once
// someone's already hired for today, partnerAvailable's own "keep today's partner" rule applies.
//
// A partner's demand can ask for an item (Lasse's one granola bar) the bot doesn't happen to be
// carrying: `demandBuyCost` prices out whatever's missing (null if it's sold nowhere reachable),
// so a candidate isn't ruled out just for arriving empty-handed, the way a human would swing by a
// store on the way to meet them.
function demandBuyCost(state: GameState, partner: NonNullable<Npc['partner']>): number | null {
  let total = 0;
  for (const wanted of partner.demand.take ?? []) {
    const missing = wanted.n - count(state, wanted.item);
    if (missing <= 0) continue;
    const offer = world.offerAnywhere(state, wanted.item);
    if (offer === null) return null;
    total += offer.price * missing;
  }
  return total;
}

function bestPartnerFor(state: GameState, wall: Wall, requireTier: 'top' | undefined): Npc | null {
  if (state.partnerToday !== null) return partnerAvailable(state, requireTier);
  const openNeeds = collectMissing(state, wall, undefined);
  const eligible = npcs.filter((npc) => {
    const partner = npc.partner;
    if (!partner || whereIs(state, npc) === null) return false;
    if (requireTier !== undefined && partner.tier !== requireTier) return false;
    const { flag, ...rest } = partner.unlock;
    if (!checkCondition(state, rest)) return false;
    if (flag && !state.flags[flag] && !meetingFor(state, npc)) return false;
    const moneyNeeded = -(partner.demand.money ?? 0);
    const buyCost = demandBuyCost(state, partner);
    if (buyCost === null) return false;
    return state.stats.money >= moneyNeeded + buyCost + moneyReserve;
  });
  if (eligible.length === 0) return null;
  const coverageValue = (npc: Npc) => (npc.partner?.wallCovers ?? []).filter((item) => openNeeds.includes(item))
    .reduce((sum, item) => sum + (world.offerAnywhere(state, item)?.price ?? 0), 0);
  return [...eligible].sort((a, b) => coverageValue(b) - coverageValue(a))[0];
}

// A demand item (Lasse's one granola bar) is paid fresh on every hire, not just the first —
// dawn wipes today's partner, not the pack, so a style that never happens to carry one would
// otherwise make a dedicated round trip for it every single day. Once a trip out for it is
// already under way, top up past just today's one to a small buffer, so the next several days'
// hires draw down a stocked pack instead of sending the bot back to the same store tomorrow.
const demandStockBuffer = 5;

function hirePartnerStep(state: GameState, wall: Wall, goTo: Mover): Choice | null {
  const partner = bestPartnerFor(state, wall, wall.topPartnerOnly === true ? 'top' : undefined);
  if (partner === null) return null;
  // Pick up anything they'll ask for before going to meet them — a human would too, and
  // bestPartnerFor already made sure this is affordable and sold somewhere.
  const demand = partner.partner!.demand;
  const short = (demand.take ?? []).find((item) => count(state, item.item) < item.n);
  if (short) {
    const offer = world.offerAnywhere(state, short.item);
    if (offer === null) return null;
    if (state.location !== offer.store.locationId) return goTo(state, offer.store.locationId);
    if (!offer.store.hours.includes(state.phase)) return null;
    return { action: { type: 'buy', store: offer.store.id, item: short.item }, why: `buy_demand_${short.item}` };
  }
  // Not short for today, but if we're already standing at the right store (because the check
  // above just walked us here, or by chance), grab a few more while we're at it.
  const topUp = (demand.take ?? []).find((item) => {
    if (count(state, item.item) >= demandStockBuffer) return false;
    const offer = world.offerAnywhere(state, item.item);
    return offer !== null && offer.store.locationId === state.location && offer.store.hours.includes(state.phase)
      && state.stats.money >= offer.price + moneyReserve;
  });
  if (topUp) {
    const offer = world.offerAnywhere(state, topUp.item)!;
    return { action: { type: 'buy', store: offer.store.id, item: topUp.item }, why: `buy_demand_${topUp.item}` };
  }
  if (!npcHere(state, partner)) {
    const place = whereIs(state, partner);
    return place === null ? null : goTo(state, place);
  }
  const flag = partner.partner!.unlock.flag;
  const meeting = flag !== undefined && !state.flags[flag] ? meetingFor(state, partner) : null;
  if (meeting) return { action: { type: 'effect', effect: meeting.effect }, why: `meet_${partner.id}` };
  return { action: { type: 'hire_partner', npc: partner.id }, why: `wall_partner_${partner.id}` };
}

function hasValidPartner(state: GameState, wall: Wall): boolean {
  if (state.partnerToday === null) return false;
  if (wall.topPartnerOnly !== true) return true;
  return npcs.find((npc) => npc.id === state.partnerToday)?.partner?.tier === 'top';
}

// Read-only readiness check for a wall's checklist, exported for wallMetrics.ts's diagnostics
// (which day the checklist first comes together, and which item was the last holdout) — mirrors
// prepStep's own checks exactly, so the diagnosis can't drift from what the bot actually does.
export function checklistStatus(state: GameState, wall: Wall): { partnerReady: boolean; missing: string[] } {
  return { partnerReady: hasValidPartner(state, wall), missing: collectMissing(state, wall, partnerDef(state)) };
}

// Getting ready and getting there are two different problems: a partner and gear are found
// wherever the bot already is (camp4, the village, the Mountain Shop; no wall trailhead has
// either), so those checks run first, from wherever we stand. Only once both are set does this
// look at whyCantStartWall's own gate (location, the morning, weather, skill, attempts) to decide
// whether to travel and start. Checking the real gate first would report only its first failing
// line (location, almost always, since prepping happens away from the trailhead) and never reach
// the gear or partner steps at all. The partner is still fetched first (not last): once hired,
// they stay hired for the rest of the day (returnLoan-style churn was the dawn problem, not this
// — dawn only clears partnerToday, and a same-day hire→travel→start all land before the next
// dawn), and a hired partner's wallCovers/wallDaysSaved/rack can strike whole lines off the
// checklist below (see wallNeedMet), so gear-hunting without one first would chase items a
// partner would have made unnecessary.
function prepStep(state: GameState, wall: Wall, goTo: Mover): Choice | null {
  if (!hasValidPartner(state, wall)) return hirePartnerStep(state, wall, goTo);
  if (collectMissing(state, wall, partnerDef(state)).length > 0) {
    // A bear raid at camp takes every carried food item in one roll, so a wall_food bag already
    // bought sits in the bear box (safe from raids, and still counted by wallNeedMet above) until
    // it's the last thing left on the checklist — otherwise it can ride around in the pack for
    // days of partner- and gear-hunting and get wiped by a single bad night along with whatever
    // ordinary food is carried too (water_jug isn't food-kind, so it was never at risk).
    const toProtect = boxableSupplyItemIds.find((item) => count(state, item) > 0);
    if (toProtect && state.location === area.campLocation) return { action: { type: 'stash', item: toProtect }, why: `stash_${toProtect}` };
    return gearStep(state, wall, goTo);
  }
  // Nothing left to gather: bring any boxed supply back into the pack first, since the real
  // checklist (whyCantStartWall) only counts what's actually carried.
  const toCarry = boxableSupplyItemIds.find((item) => stashedCount(state, item) > 0);
  if (toCarry) {
    if (state.location !== area.campLocation) return goTo(state, area.campLocation);
    return { action: { type: 'unstash', item: toCarry }, why: `unstash_${toCarry}` };
  }
  const reason = whyCantStartWall(state, wall);
  if (reason === null) return { action: { type: 'start_wall', wall: wall.id }, why: `start_${wall.id}` };
  if (reason === 'not_here') {
    // Dawn clears partnerToday every calendar morning (wallRules.ts), so a hired partner is only
    // good for the rest of THIS day. Travel costs exactly one phase, and starting only works in
    // morning or afternoon — so the trip has to leave in the morning to land in the afternoon
    // with time to start. Leaving any later (afternoon travel lands in the evening; leaving from
    // evening or night crosses into tomorrow, which is exactly the dawn reset this is dodging)
    // just strands the bot at the wall with no partner and no way back to fetch one today. Better
    // to hold off and let the ordinary day (below in planner.ts) carry on — it heads back to camp
    // for the night on its own — and try the whole hire-travel-start dash again fresh tomorrow.
    if (state.phase !== 'morning') return null;
    return goTo(state, wall.startLocation);
  }
  if (reason === 'not_morning') {
    if (state.phase === 'evening' || state.phase === 'night') return { action: { type: 'sleep' }, why: 'sleep_before_wall' };
    return { action: { type: 'wait' }, why: 'wait_for_wall_morning' };
  }
  // 'storm', 'too_hard', 'no_attempts': nothing to do now; let the normal day (fee, food, fire,
  // sleep) carry on and try again next time this is called.
  return null;
}

function attemptsLeft(state: GameState): number {
  const maxAttempts = { ...defaultTuning, ...state.tuning }.maxWallAttempts;
  return maxAttempts - state.climb.attemptsUsed;
}

// Mirrors climbPlan.ts's own margin exactly (marginFor there relaxes it to 0 for a Sea-sized
// goal): craggedOut has to agree with targetCrag on when the ground crag ladder is actually
// exhausted, or this hack kicks in two skill points early and hijacks the bot into "training"
// on some other wall while ordinary crag climbing could still have taught it more.
function craggedOut(state: GameState, targetWallId: string): boolean {
  const maxCragCap = Math.max(...crags.map((crag) => crag.skillCap));
  return state.stats.skill >= maxCragCap - marginFor(targetWallId);
}

// The wall worth working on right now: the goal itself once skill covers it, otherwise (only
// Sea of Dreams needs this) the hardest wall already within reach, to farm crux skill with the
// one spare attempt before the goal gets the last one.
export function pickGoalWall(state: GameState, targetWallId: string): Wall | null {
  const target = walls.find((wall) => wall.id === targetWallId) ?? null;
  if (target === null) return null;
  if (state.stats.skill >= target.minSkill) return target;
  if (!craggedOut(state, targetWallId)) return null;
  if (attemptsLeft(state) < 2) return null;
  const trainable = [...walls]
    .filter((wall) => wall.id !== target.id && state.stats.skill >= wall.minSkill)
    .sort((a, b) => b.minSkill - a.minSkill)[0];
  return trainable ?? null;
}

// What to do while actually on a wall: resolve everything except the crux itself (run.ts does
// that centrally, the way it resolves chases). A training wall bails as soon as no crux is left
// to climb, so it never risks topping out on the wrong wall.
function onWallChoice(state: GameState, targetWallId: string): Choice {
  const climb = state.wall!;
  const wall = walls.find((candidate) => candidate.id === climb.wallId)!;
  const training = climb.wallId !== targetWallId;
  const cruxesLeft = wall.pitches.slice(climb.pitch).some((pitch) => pitch.crux);
  if (training && (climb.pitch >= wall.pitches.length - 1 || !cruxesLeft)) {
    return { action: { type: 'bail' }, why: 'bail_training_done' };
  }
  if (state.phase === 'night') {
    // Without a portaledge, a pitch with no ledge below it (wallRules.ts's canBivyHere) leaves
    // climb_pitch AND bivy both illegal at night — bailing is the only real option, so choose it
    // straight away instead of retrying a bivy that keeps getting rejected until the generic
    // "stuck" fallback (run.ts) bails anyway, several wasted steps later.
    if (!canBivyHere(state, wall, climb.pitch)) return { action: { type: 'bail' }, why: 'bail_no_ledge' };
    return { action: { type: 'bivy' }, why: 'bivy' };
  }
  return { action: { type: 'climb_pitch' }, why: training ? 'climb_pitch_training' : 'climb_pitch' };
}

// The bot's one wall-phase entry point: what to do this step, or null to let the rest of the
// planner (village, camp, crags) carry on as if there were no wall goal yet.
export function wallStep(state: GameState, targetWallId: string, goTo: Mover): Choice | null {
  if (state.wall !== null) return onWallChoice(state, targetWallId);
  const goal = pickGoalWall(state, targetWallId);
  return goal === null ? null : prepStep(state, goal, goTo);
}
