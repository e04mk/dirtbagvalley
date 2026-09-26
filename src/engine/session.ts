// The one place that holds the current GameState and calls the sim's apply().
// Scenes read the state and listen for events; they never change the state themselves.

import { newRun, apply } from '../sim';
import type { Action, GameState, SimEvent } from '../sim';
import { seedViewRandom } from './viewRandom';

// newRun is true once, when a fresh run replaces the old one (events is then empty).
export type EventListener = (events: SimEvent[], state: GameState, newRun: boolean) => void;

let state: GameState = newRun(1);
const listeners = new Set<EventListener>();

export function currentState(): GameState {
  return state;
}

// Sends an action to the sim, keeps the new state and tells every listener what happened.
export function act(action: Action): SimEvent[] {
  const result = apply(state, action);
  state = result.state;
  for (const listener of listeners) listener(result.events, state, false);
  return result.events;
}

// Starts a fresh run. Listeners are told it is a new run, so they redraw from scratch.
export function startRun(seed: number): void {
  state = newRun(seed);
  // Presentation randomness follows the run seed, so a seeded e2e run looks the same every time.
  seedViewRandom(seed);
  for (const listener of listeners) listener([], state, true);
}

// For the debug hook: tells the listeners about events that did not happen in the sim, to
// preview how they look and sound (a found item). The game state stays as it is.
export function replayEvents(events: SimEvent[]): void {
  for (const listener of listeners) listener(events, state, false);
}

// Returns a function that removes the listener again (call it when a scene shuts down).
export function onSimEvents(listener: EventListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// A seed for a new run when none is given: taken from the clock, which is fine outside the sim.
export function seedFromClock(): number {
  return Date.now() % 1_000_000_007;
}
