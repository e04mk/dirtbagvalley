// The clock: 30 days of four phases. Passing a phase ticks hunger, hangover and warmth, runs the
// night's cold, starts new days, and ends the run with 'snow' after the last night.

import type { Phase } from './effects';
import type { EndCause, GameState, SimEvent } from './types';
import { changeStat, setStat } from './stats';
import { hasItem } from './inventory';
import * as tuning from './tuning';

export const phases: Phase[] = ['morning', 'afternoon', 'evening', 'night'];

// Ends the run once; later calls keep the first cause.
export function endRun(draft: GameState, cause: EndCause, events: SimEvent[]): void {
  if (draft.over !== null) return;
  draft.over = cause;
  events.push({ type: 'run_over', cause });
}

// How much warmth a night outside costs, given the best shelter you own.
export function nightWarmthLoss(state: GameState): number {
  if (hasItem(state, tuning.sleepingBagItem)) return tuning.nightWarmthLossWithBag;
  if (hasItem(state, tuning.tentItem)) return tuning.nightWarmthLossWithTent;
  return tuning.nightWarmthLossNoGear;
}

// Lets `count` phases pass, stopping early if the run ends.
export function passPhases(draft: GameState, count: number, events: SimEvent[]): void {
  for (let i = 0; i < count && draft.over === null; i++) {
    passPhase(draft, events);
  }
}

// Lets phases pass until it is morning of the next day.
export function passUntilMorning(draft: GameState, events: SimEvent[]): void {
  const startDay = draft.day;
  while (draft.over === null && draft.day === startDay) {
    passPhase(draft, events);
  }
}

function passPhase(draft: GameState, events: SimEvent[]): void {
  const leaving = draft.phase;

  // The sun and a sober day: morning and afternoon warm you up and clear the hangover.
  if (leaving === 'morning' || leaving === 'afternoon') {
    changeStat(draft, 'warmth', tuning.warmthGainPerDayPhase, events);
    changeStat(draft, 'hangover', -tuning.hangoverDropPerDayPhase, events);
  }
  if (leaving === 'night') {
    const warmthLost = nightWarmthLoss(draft);
    changeStat(draft, 'warmth', -warmthLost, events);
    events.push({ type: 'night_cold', warmthLost });
  }

  changeStat(draft, 'hunger', tuning.hungerPerPhase, events);

  if (leaving === 'night') {
    if (draft.day >= tuning.totalDays) {
      // The first snow closes the walls. The clock stays on the last night.
      endRun(draft, 'snow', events);
      return;
    }
    draft.day += 1;
    draft.phase = 'morning';
    events.push({ type: 'day_started', day: draft.day });
    changeStat(draft, 'heat', -tuning.heatDropPerDay, events);
  } else {
    draft.phase = phases[phases.indexOf(leaving) + 1];
  }
  events.push({ type: 'phase_advanced', day: draft.day, phase: draft.phase });

  checkBody(draft, events);
}

// Ends the run or knocks you out when a stat hits its limit.
export function checkBody(draft: GameState, events: SimEvent[]): void {
  if (draft.over !== null) return;
  if (draft.stats.warmth <= 0) {
    endRun(draft, 'clinic', events);
    return;
  }
  if (draft.stats.heat >= tuning.statRanges.heat.max) {
    endRun(draft, 'evicted', events);
    return;
  }
  if (draft.stats.hunger >= tuning.statRanges.hunger.max) collapse(draft, events);
}

// At maximum hunger you collapse and lose a day; too many collapses and you wake in the clinic.
function collapse(draft: GameState, events: SimEvent[]): void {
  draft.collapses += 1;
  events.push({ type: 'collapsed' });
  if (draft.collapses >= tuning.collapsesBeforeClinic) {
    endRun(draft, 'clinic', events);
    return;
  }
  setStat(draft, 'hunger', tuning.hungerAfterCollapse, events);
  passPhases(draft, tuning.phasesPerDay, events);
}
