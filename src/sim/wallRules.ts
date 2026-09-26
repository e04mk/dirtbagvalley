// The checks for big walls: which checklist lines you meet (with a partner's gear and the days
// they save), why a wall can't be started yet, and the partner on the wall.

import type { GameState } from './types';
import type { PartnerDef, Requirement, Wall } from '../data/schema';
import { findNpc, findWall } from './lookup';
import { itemCount } from './inventory';
import { meetsRequirement } from './crags';
import { peoplePerWallTeam, portaledgeItem, tune, wallFoodItem, waterItem } from './tuning';

// The partner who would climb the wall: the one on it now, or today's hire before you start.
export function wallPartner(state: GameState): PartnerDef | undefined {
  const npcId = state.wall !== null ? state.wall.partner : state.partnerToday;
  if (npcId === null) return undefined;
  return findNpc(npcId)?.partner;
}

// Supplies (wall food and water) are counted per person-day, so a fast partner needs fewer.
function isSupply(itemId: string): boolean {
  return itemId === wallFoodItem || itemId === waterItem;
}

// One checklist line on a wall: the partner's gear covers its item, a fast partner lowers the
// supplies, and everything else works as on a crag (alternatives, partner, rack).
export function meetsWallRequirement(state: GameState, requirement: Requirement): boolean {
  if (requirement.anyOf !== undefined) {
    return requirement.anyOf.some((option) => meetsWallRequirement(state, option));
  }
  const partner = wallPartner(state);
  const item = requirement.item;
  if (item !== undefined && (partner?.wallCovers ?? []).includes(item)) return true;
  if (item !== undefined && isSupply(item)) {
    const daysSaved = partner?.wallDaysSaved ?? 0;
    const needed = Math.max(0, (requirement.count ?? 1) - daysSaved * peoplePerWallTeam);
    return itemCount(state, item) >= needed;
  }
  return meetsRequirement(state, requirement);
}

// The goal board's checklist: every line of the wall with a tick or a cross.
export function wallChecklist(state: GameState, wallId: string): { label: string; met: boolean }[] {
  const wall = findWall(wallId);
  if (wall === undefined) return [];
  return wall.needs.map((requirement) => ({ label: requirement.label, met: meetsWallRequirement(state, requirement) }));
}

// Why start_wall is refused right now, or null if you can go. Checked in this order.
export function whyCantStartWall(state: GameState, wall: Wall): string | null {
  if (state.location !== wall.startLocation) return 'not_here';
  // You walk in with today's partner and start after the approach: morning or afternoon only
  // (partnerToday survives travel and is only cleared at the next dawn).
  if (state.phase !== 'morning' && state.phase !== 'afternoon') return 'not_morning';
  if (state.climb.attemptsUsed >= tune(state).maxWallAttempts) return 'no_attempts';
  if (state.stats.skill < wall.minSkill) return 'too_hard';
  const partner = wallPartner(state);
  if (state.partnerToday === null || partner === undefined) return 'no_partner';
  if (wall.topPartnerOnly === true && partner.tier !== 'top') return 'need_top_partner';
  if (!wall.needs.every((requirement) => meetsWallRequirement(state, requirement))) return 'missing_gear';
  if (itemCount(state, waterItem) < (wall.approachWater ?? 0)) return 'missing_gear';
  if (state.weather.today === 'storm') return 'storm';
  return null;
}

// You can sleep where the last pitch ended on a ledge, at the base, or anywhere with a portaledge
// (yours or your partner's).
export function canBivyHere(state: GameState, wall: Wall, pitchIndex: number): boolean {
  if (hasPortaledge(state)) return true;
  if (pitchIndex === 0) return true;
  return wall.pitches[pitchIndex - 1].ledge !== 'none';
}

export function hasPortaledge(state: GameState): boolean {
  return itemCount(state, portaledgeItem) > 0 || (wallPartner(state)?.wallCovers ?? []).includes(portaledgeItem);
}
