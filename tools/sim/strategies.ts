// Bot strategies: each one looks at the state and picks the next action.
// M0 has only "waiter", which lets time pass. Greedy hustler, careful saver and party animal
// come when the sim has hustles, food and walls.
import type { Action, GameState } from '../../src/sim/types';

export type Strategy = (state: GameState, wall: string) => Action;

// Sleeps at night and waits otherwise: the simplest possible player, for smoke testing.
function waiter(state: GameState): Action {
  return state.phase === 'night' ? { type: 'sleep' } : { type: 'wait' };
}

export const strategies: Record<string, Strategy> = { waiter };
