// Climbing a wall pitch by pitch: normal pitches auto-resolve with a chance roll, cruxes wait for
// the engine's mini-game (crux_result). Two pitches fit in a phase; the night must be a bivy.

import type { CruxParams, GameState, SimEvent, WallClimb } from './types';
import type { Pitch, Wall } from '../data/schema';
import { findItem, findWall } from './lookup';
import { changeStat } from './stats';
import { itemCount, takeItem } from './inventory';
import { chance, pick } from './rng';
import { endRun, passPhases, setFlag } from './time';
import { wallPartner } from './wallRules';
import { bail } from './walls';
import { addTally } from './tally';
import { tune, wallFoodItem } from './tuning';

// The chance to get up a normal pitch right now (contracts: M3).
export function pitchChance(state: GameState, pitch: Pitch): number {
  const tuning = tune(state);
  let odds = tuning.pitchBaseChance + (state.stats.skill - pitch.difficulty) * tuning.pitchChancePerSkill;
  odds += wallPartner(state)?.wallBonus ?? 0;
  odds -= state.stats.hunger / tuning.pitchHungerDivisor;
  odds -= state.stats.hangover * tuning.pitchHangoverPenalty;
  if (state.stats.warmth < tuning.pitchColdBelow) odds -= tuning.pitchColdPenalty;
  if (state.weather.today === 'storm') odds -= tuning.pitchStormPenalty;
  return Math.min(tuning.pitchChanceMax, Math.max(tuning.pitchChanceMin, odds));
}

// The crux mini-game's numbers for a pitch, or null for a normal pitch.
export function cruxOf(wall: Wall, pitchIndex: number): CruxParams | null {
  const pitch = wall.pitches[pitchIndex];
  if (!pitch.crux || pitch.cruxParams === undefined) return null;
  return { wall: wall.id, pitch: pitchIndex, ...pitch.cruxParams };
}

// The wall you are on and its data, or null (with a rejection) if you are not on one.
function currentWall(draft: GameState, events: SimEvent[]): { climb: WallClimb; wall: Wall } | null {
  const climb = draft.wall;
  const wall = climb === null ? undefined : findWall(climb.wallId);
  if (climb === null || wall === undefined) {
    events.push({ type: 'rejected', reason: 'not_on_wall' });
    return null;
  }
  return { climb, wall };
}

export function climbPitch(draft: GameState, events: SimEvent[]): void {
  const current = currentWall(draft, events);
  if (current === null) return;
  const { climb, wall } = current;
  if (climb.pendingCrux !== null) {
    events.push({ type: 'rejected', reason: 'crux_pending' });
    return;
  }
  if (draft.phase === 'night') {
    events.push({ type: 'rejected', reason: 'must_bivy' });
    return;
  }
  const crux = cruxOf(wall, climb.pitch);
  if (crux !== null) {
    climb.pendingCrux = crux;
    events.push({ type: 'crux_start', ...crux });
    return;
  }
  const pitch = wall.pitches[climb.pitch];
  if (chance(draft, pitchChance(draft, pitch))) {
    finishPitch(draft, wall, events);
    return;
  }
  // A failed pitch is retried: either the time is gone, or a piece of gear is.
  const tuning = tune(draft);
  if (chance(draft, tuning.pitchFailLosePhaseChance)) {
    events.push({ type: 'pitch_done', wall: wall.id, pitch: climb.pitch, success: false });
    spendWallTime(draft, 1, events);
    return;
  }
  const lost = dropGear(draft, events);
  events.push({ type: 'pitch_done', wall: wall.id, pitch: climb.pitch, success: false, lost });
  spendWallTime(draft, tuning.pitchPhaseCost, events);
}

export function cruxResult(draft: GameState, success: boolean, quality: number, placements: number, events: SimEvent[]): void {
  const climb = draft.wall;
  const wall = climb === null ? undefined : findWall(climb.wallId);
  if (climb === null || climb.pendingCrux === null || wall === undefined) {
    events.push({ type: 'rejected', reason: 'no_crux' });
    return;
  }
  const crux = climb.pendingCrux;
  climb.pendingCrux = null;
  climb.placementsLastCrux = placements;
  const tuning = tune(draft);
  if (success) {
    const cleanness = Math.min(1, Math.max(0, quality));
    changeStat(draft, 'skill', Math.round(tuning.cruxSkillGain * cleanness), events);
    events.push({ type: 'crux_over', success: true, bigFall: false });
    finishPitch(draft, wall, events);
    return;
  }
  // Too little gear in when you fall means a long, bad fall.
  const bigFall = placements < crux.moves / crux.gearSpacing / 2;
  events.push({ type: 'crux_over', success: false, bigFall });
  addTally(draft, 'crux_falls', 1);
  if (chance(draft, tuning.cruxFallFoodChance)) takeItem(draft, wallFoodItem, tuning.cruxFallFood, events);
  if (bigFall) {
    addTally(draft, 'big_falls', 1);
    if (chance(draft, tuning.bigFallClinicChance)) {
      setFlag(draft, 'clinic_fall', events);
      endRun(draft, 'clinic', events);
      return;
    }
    // Some big falls end the attempt; the rest just cost you the time to pull yourself together.
    if (chance(draft, tuning.bigFallBailChance)) {
      bail(draft, events);
      return;
    }
  }
  spendWallTime(draft, 1, events);
}

// A pitch is done: count it, and on the last one you are on top and the run ends.
function finishPitch(draft: GameState, wall: Wall, events: SimEvent[]): void {
  const climb = draft.wall!;
  events.push({ type: 'pitch_done', wall: wall.id, pitch: climb.pitch, success: true });
  climb.pitch += 1;
  draft.climb.pitchesClimbed += 1;
  if (climb.pitch >= wall.pitches.length) {
    draft.climb.summited = true;
    draft.wall = null;
    addTally(draft, `summit_${wall.id}`, 1);
    endRun(draft, 'summit', events);
    return;
  }
  spendWallTime(draft, tune(draft).pitchPhaseCost, events);
}

// Pitches take part of a phase. Whole phases pass as they fill up, but never past the night:
// there the day on the wall ends and you have to bivy.
export function spendWallTime(draft: GameState, phases: number, events: SimEvent[]): void {
  const climb = draft.wall;
  if (climb === null) return;
  climb.phaseUsed += phases;
  while (climb.phaseUsed >= 1 && draft.phase !== 'night' && draft.over === null) {
    climb.phaseUsed -= 1;
    passPhases(draft, 1, events);
  }
  if (draft.phase === 'night') climb.phaseUsed = 0;
}

// A fumbled piece of gear goes down the wall. Returns its id, or undefined if you had none.
function dropGear(draft: GameState, events: SimEvent[]): string | undefined {
  const gear = Object.keys(draft.items).filter((id) => findItem(id)?.kind === 'gear' && itemCount(draft, id) > 0);
  if (gear.length === 0) return undefined;
  const item = pick(draft, gear);
  takeItem(draft, item, 1, events);
  addTally(draft, 'gear_dropped', 1);
  return item;
}
