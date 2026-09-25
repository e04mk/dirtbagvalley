// Weather: each day is clear, a cold snap or a storm, rolled a day ahead from the area's chances
// (so the Visitor Center can forecast it), with a cap on storms per season.

import type { GameState, SimEvent, Weather } from './types';
import { currentArea } from './lookup';
import { random } from './rng';
import { tune } from './tuning';

export function rollWeather(draft: GameState): Weather {
  const chances = currentArea().weather;
  if (chances === undefined) return 'clear';
  const roll = random(draft);
  if (roll < chances.stormChance) {
    if (draft.stormsSoFar < chances.maxStorms) {
      draft.stormsSoFar += 1;
      return 'storm';
    }
    return 'cold_snap';   // the storm cap is used up; it is still a nasty day
  }
  if (roll < chances.stormChance + chances.coldSnapChance) return 'cold_snap';
  return 'clear';
}

// At dawn tomorrow's weather arrives and the next day's is rolled.
export function advanceWeather(draft: GameState, events: SimEvent[]): void {
  draft.weather = { today: draft.weather.tomorrow, tomorrow: rollWeather(draft) };
  events.push({ type: 'weather', today: draft.weather.today, tomorrow: draft.weather.tomorrow });
}

// Extra warmth a night costs because of today's weather.
export function weatherNightCost(state: GameState): number {
  const tuning = tune(state);
  if (state.weather.today === 'storm') return tuning.stormNightExtra;
  if (state.weather.today === 'cold_snap') return tuning.coldSnapNightExtra;
  return 0;
}
