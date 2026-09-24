// Small helpers for driving the pure sim in tests: apply several actions, jump to a phase,
// and set up stats or items through the sim's own debug actions.
import { apply } from '../../src/sim/index';
import type { Action, GameState, SimEvent, StatName } from '../../src/sim/types';

export type Step = { state: GameState; events: SimEvent[] };

// Applies actions in order; returns the final state and all events on the way.
export function play(state: GameState, actions: Action[]): Step {
  let current = state;
  const events: SimEvent[] = [];
  for (const action of actions) {
    const step = apply(current, action);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

export function withStat(state: GameState, stat: StatName, value: number): GameState {
  return play(state, [{ type: 'debug_set_stat', stat, value }]).state;
}

export function withItem(state: GameState, item: string, n: number): GameState {
  return play(state, [{ type: 'debug_give', item, n }]).state;
}

// Waits until the clock shows the wanted phase (at most one day), keeping the player fed
// and warm so the waiting itself cannot end the run.
export function atPhase(state: GameState, phase: GameState['phase']): GameState {
  let current = state;
  for (let step = 0; step < 4 && current.phase !== phase; step++) {
    current = withStat(withStat(current, 'hunger', 0), 'warmth', 100);
    current = play(current, [{ type: 'wait' }]).state;
  }
  if (current.phase !== phase) throw new Error(`could not reach phase ${phase}`);
  return current;
}

export function rejection(events: SimEvent[]): string | null {
  const rejected = events.find((event) => event.type === 'rejected');
  return rejected && rejected.type === 'rejected' ? rejected.reason : null;
}
