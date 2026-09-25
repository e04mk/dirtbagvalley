// Small helpers shared by the sim's unit tests.

import { apply, newRun } from './index';
import type { Action, GameState, SimEvent } from './types';
import { findStore } from './lookup';

// Applies a list of actions and returns the final state and every event on the way.
export function play(state: GameState, actions: Action[]): { state: GameState; events: SimEvent[] } {
  let current = state;
  const events: SimEvent[] = [];
  for (const action of actions) {
    const result = apply(current, action);
    current = result.state;
    events.push(...result.events);
  }
  return { state: current, events };
}

// Like play, but escapes any chase that comes up (a dawn ranger sweep, a coyote) so long runs
// of actions are not blocked by a chase waiting for its result.
export function playThrough(state: GameState, actions: Action[]): GameState {
  let current = state;
  for (const action of actions) {
    if (current.chase !== null) current = apply(current, { type: 'chase_result', success: true, quality: 1 }).state;
    current = apply(current, action).state;
  }
  return current;
}

// A fresh run at a location, with extra items and money (cents), for testing one rule.
export function runAt(location: string, extras: { items?: Record<string, number>; money?: number; skill?: number } = {}): GameState {
  const actions: Action[] = [{ type: 'debug_goto', location }];
  for (const [item, n] of Object.entries(extras.items ?? {})) actions.push({ type: 'debug_give', item, n });
  if (extras.money !== undefined) actions.push({ type: 'debug_set_stat', stat: 'money', value: extras.money });
  if (extras.skill !== undefined) actions.push({ type: 'debug_set_stat', stat: 'skill', value: extras.skill });
  return play(newRun(1), actions).state;
}

// The priciest thing a store sells, so tests don't depend on today's price list.
export function priciestItem(storeId: string): { itemId: string; price: number } {
  const stock = findStore(storeId)!.stock;
  return stock.reduce((best, line) => (line.price > best.price ? line : best), stock[0]);
}
