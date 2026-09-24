// What each Action does to the state, and which actions the engine can offer right now.

import type { Action, ActionContext, ActionOption, GameState, SimEvent } from './types';
import { applyEffect } from './effects';
import { passPhases, passUntilMorning } from './time';
import { setStat } from './stats';
import { giveItem, takeItem } from './inventory';
import * as tuning from './tuning';

// Changes `draft` in place for one action. apply() in index.ts makes the copy and checks the end.
export function runAction(draft: GameState, action: Action, events: SimEvent[]): void {
  switch (action.type) {
    case 'wait':
      passPhases(draft, 1, events);
      return;
    case 'sleep':
      if (!canSleep(draft)) {
        events.push({ type: 'rejected', reason: 'not_tired' });
        return;
      }
      passUntilMorning(draft, events);
      return;
    case 'travel':
      if (action.to === draft.location) {
        events.push({ type: 'rejected', reason: 'already_here' });
        return;
      }
      draft.location = action.to;
      events.push({ type: 'moved', to: action.to });
      passPhases(draft, tuning.travelPhases, events);
      return;
    case 'effect':
      applyEffect(draft, action.effect, events);
      return;
    case 'chase_result':
    case 'crux_result':
      // Chases and cruxes arrive in M1 and M3; until then the result changes nothing.
      return;
    case 'debug_set_stat':
      setStat(draft, action.stat, action.value, events);
      return;
    case 'debug_give':
      if (action.n >= 0) giveItem(draft, action.item, action.n, events);
      else takeItem(draft, action.item, -action.n, events);
      return;
    case 'debug_goto':
      draft.location = action.location;
      events.push({ type: 'moved', to: action.location });
      return;
  }
}

// You can go to bed in the evening or at night.
function canSleep(state: GameState): boolean {
  return state.phase === 'evening' || state.phase === 'night';
}

// A minimal menu for M0: wait and sleep. Hotspot actions from src/data join in M1.
export function availableActions(state: GameState, context: ActionContext): ActionOption[] {
  if (state.over !== null) return [];
  const options: ActionOption[] = [{ action: { type: 'wait' }, label: 'action_wait', enabled: true }];
  const sleepAllowed = canSleep(state);
  options.push({
    action: { type: 'sleep' },
    label: 'action_sleep',
    enabled: sleepAllowed,
    reason: sleepAllowed ? undefined : 'not_tired',
  });
  // The context is not used yet; hotspots will need it.
  void context;
  return options;
}
