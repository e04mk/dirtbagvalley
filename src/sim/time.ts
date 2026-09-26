// The clock: the area's season (30 days in Yosemite) of four phases. Passing a phase ticks
// hunger, hangover and warmth, runs the night's cold and ends the run after the last night.

import type { Phase } from './effects';
import type { EndCause, GameState, SimEvent } from './types';
import { changeStat, setStat } from './stats';
import { currentArea, findItem } from './lookup';
import { nightRaids } from './camp';
import { endOfNight } from './campsite';
import { dawn } from './dawn';
import { weatherNightCost } from './weather';
import { checkDanger } from './danger';
import { dailyFlagPrefix, phasesPerDay, statRanges, tune } from './tuning';

export const phases: Phase[] = ['morning', 'afternoon', 'evening', 'night'];

// Ends the run once; later calls keep the first cause.
export function endRun(draft: GameState, cause: EndCause, events: SimEvent[]): void {
  if (draft.over !== null) return;
  draft.over = cause;
  events.push({ type: 'run_over', cause });
}

// Sets a plain flag on the final state, for content to match with a `flag` condition (for
// example the end-screen tip picker telling apart why a clinic run ended).
export function setFlag(draft: GameState, flag: string, events: SimEvent[]): void {
  draft.flags[flag] = true;
  events.push({ type: 'flag_set', flag });
}

// How much warmth a night costs: every piece of warm gear you own (beanie, tent, sleeping bag)
// takes its warmth off the base loss. Each item counts once, however many you have.
export function nightWarmthLoss(state: GameState): number {
  const tuning = tune(state);
  const gearLoss = Math.max(tuning.nightWarmthLossMin, tuning.nightWarmthLossBase - gearWarmth(state));
  // Gear can't keep out a storm or a cold snap: the weather adds on top.
  return gearLoss + weatherNightCost(state);
}

// The warmth of every piece of warm gear you own; each item counts once.
export function gearWarmth(state: GameState): number {
  let total = 0;
  for (const itemId of Object.keys(state.items)) {
    const item = findItem(itemId);
    if (item !== undefined && item.kind === 'gear') total += item.warmth ?? 0;
  }
  return total;
}

// Lets `count` phases pass, stopping early if the run ends.
export function passPhases(draft: GameState, count: number, events: SimEvent[]): void {
  for (let i = 0; i < count && draft.over === null; i++) {
    passPhase(draft, events);
  }
}

// Lets phases pass until it is morning of the next day. `nightCold: false` is for nights whose
// cold was already paid another way (a benighted climber pays benightedWarmthLoss instead).
export function passUntilMorning(draft: GameState, events: SimEvent[], nightCold = true): void {
  const startDay = draft.day;
  while (draft.over === null && draft.day === startDay) {
    passPhase(draft, events, nightCold);
  }
}

function passPhase(draft: GameState, events: SimEvent[], nightCold = true): void {
  const leaving = draft.phase;
  const tuning = tune(draft);

  // The sun and a sober day: morning and afternoon warm you up and clear the hangover.
  if (leaving === 'morning' || leaving === 'afternoon') {
    changeStat(draft, 'warmth', tuning.warmthGainPerDayPhase, events);
    changeStat(draft, 'hangover', -tuning.hangoverDropPerDayPhase, events);
  }
  let squatted = false;
  if (leaving === 'night') {
    nightRaids(draft, events);
    // Before dawn clears the today_ flags, so paying in the day covers the night that follows.
    squatted = endOfNight(draft, events);
  }
  if (leaving === 'night' && nightCold) {
    const warmthLost = nightWarmthLoss(draft);
    changeStat(draft, 'warmth', -warmthLost, events);
    events.push({ type: 'night_cold', warmthLost });
  }

  changeStat(draft, 'hunger', tuning.hungerPerPhase, events);

  if (leaving === 'night') {
    if (draft.day >= currentArea().seasonDays) {
      // The season is over (in Yosemite: the first snow). The clock stays on the last night.
      endRun(draft, 'season_end', events);
      return;
    }
    draft.day += 1;
    draft.phase = 'morning';
    events.push({ type: 'day_started', day: draft.day });
    changeStat(draft, 'heat', -dailyHeatDrop(draft), events);
    clearDailyFlags(draft, events);
    dawn(draft, squatted, events);
  } else {
    draft.phase = phases[phases.indexOf(leaving) + 1];
  }
  events.push({ type: 'phase_advanced', day: draft.day, phase: draft.phase });

  checkBody(draft, events);
  checkDanger(draft, events);
}

// Ranger heat cools a little every morning, and faster the more karma you have.
export function dailyHeatDrop(state: GameState): number {
  const tuning = tune(state);
  const karmaBonus = Math.min(tuning.maxKarmaHeatDrop, Math.floor(state.stats.karma / tuning.karmaPerExtraHeatDrop));
  return tuning.heatDropPerDay + karmaBonus;
}

// Flags named 'today_...' make a deed once per day (contracts section 9), so dawn clears them.
function clearDailyFlags(draft: GameState, events: SimEvent[]): void {
  for (const flag of Object.keys(draft.flags)) {
    if (!flag.startsWith(dailyFlagPrefix)) continue;
    delete draft.flags[flag];
    events.push({ type: 'flag_cleared', flag });
  }
}

// Ends the run or knocks you out when a stat hits its limit.
export function checkBody(draft: GameState, events: SimEvent[]): void {
  if (draft.over !== null) return;
  if (draft.stats.warmth <= 0) {
    setFlag(draft, 'clinic_cold', events);
    endRun(draft, 'clinic', events);
    return;
  }
  if (draft.stats.heat >= statRanges.heat.max) {
    endRun(draft, 'evicted', events);
    return;
  }
  if (draft.stats.hunger >= statRanges.hunger.max) collapse(draft, events);
}

// At maximum hunger you collapse and lose a day; too many collapses and you wake in the clinic.
function collapse(draft: GameState, events: SimEvent[]): void {
  draft.collapses += 1;
  const tuning = tune(draft);
  events.push({ type: 'collapsed' });
  if (draft.collapses >= tuning.collapsesBeforeClinic) {
    setFlag(draft, 'clinic_hunger', events);
    endRun(draft, 'clinic', events);
    return;
  }
  setStat(draft, 'hunger', tuning.hungerAfterCollapse, events);
  passPhases(draft, phasesPerDay, events);
}
