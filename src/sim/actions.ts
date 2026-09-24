// What each Action does to the state. apply() in index.ts makes the copy and checks the end.

import type { Action, ActionCost, GameState, SimEvent } from './types';
import type { Effect } from './effects';
import { applyEffect } from './effects';
import { passPhases, passUntilMorning } from './time';
import { changeStat, setStat } from './stats';
import { giveItem, takeItem } from './inventory';
import { useItem } from './eating';
import { buy, sell } from './shops';
import { climbCrag } from './crags';
import { resolveChase } from './chases';
import { stash, unstash } from './camp';
import { tune } from './tuning';

// Changes `draft` in place for one action.
export function runAction(draft: GameState, action: Action, events: SimEvent[]): void {
  // While a chase is running, only its result (and debug tools) are accepted.
  if (draft.chase !== null && action.type !== 'chase_result' && !action.type.startsWith('debug_')) {
    events.push({ type: 'rejected', reason: 'in_chase' });
    return;
  }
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
      moveTo(draft, action.to, events);
      passPhases(draft, tune(draft).travelPhases, events);
      return;
    case 'walk':
      // Walking into the next location costs no time; only the map's travel does.
      moveTo(draft, action.to, events);
      return;
    case 'effect':
      runEffectAction(draft, action.effect, action.cost, events);
      return;
    case 'use_item':
      useItem(draft, action.item, events);
      return;
    case 'buy':
      buy(draft, action.store, action.item, events);
      return;
    case 'sell':
      sell(draft, action.store, action.item, action.n, events);
      return;
    case 'climb_crag':
      climbCrag(draft, action.crag, action.effect, events);
      return;
    case 'stash':
      stash(draft, action.item, events);
      return;
    case 'unstash':
      unstash(draft, action.item, events);
      return;
    case 'chase_result':
      // quality (how cleanly you escaped) is not used yet; it can scale rewards later.
      resolveChase(draft, action.success, action.droppedFood ?? 0, events);
      return;
    case 'crux_result':
      // Cruxes arrive in M3; until then the result changes nothing.
      return;
    case 'debug_set_stat':
      setStat(draft, action.stat, action.value, events);
      return;
    case 'debug_give':
      if (action.n >= 0) giveItem(draft, action.item, action.n, events);
      else takeItem(draft, action.item, -action.n, events);
      return;
    case 'debug_goto':
      moveTo(draft, action.location, events);
      return;
  }
}

function moveTo(draft: GameState, location: string, events: SimEvent[]): void {
  draft.location = location;
  events.push({ type: 'moved', to: location });
}

// You can go to bed in the evening or at night.
export function canSleep(state: GameState): boolean {
  return state.phase === 'evening' || state.phase === 'night';
}

// Pays the cost first (refusing if you can't afford it), then the effect, then the time passes.
function runEffectAction(draft: GameState, effect: Effect, cost: ActionCost | undefined, events: SimEvent[]): void {
  const price = cost?.money ?? 0;
  if (price > draft.stats.money) {
    events.push({ type: 'rejected', reason: 'no_money' });
    return;
  }
  if (price > 0) changeStat(draft, 'money', -price, events);
  applyEffect(draft, effect, events);
  passPhases(draft, cost?.phase ?? 0, events);
}
