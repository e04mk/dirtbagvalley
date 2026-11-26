// Turns a thumb's slide on the phone touch pad into game keys: a short slide walks (or moves
// up and down), a long sideways slide also runs. Kept free of the DOM so it can be unit tested.

import type { GameKey } from './input';

// Distances in CSS pixels from where the thumb first touched the pad.
export const PAD_DEAD_ZONE = 14;      // smaller slides do nothing, so a resting thumb doesn't walk
export const PAD_RUN_DISTANCE = 56;   // a sideways slide this far also holds Run

// Only the stronger direction counts, so a slightly diagonal run never sends you down the rope.
// allowRun is false where Run means something else (in the crux it is "rest").
export function padKeys(dx: number, dy: number, allowRun: boolean): GameKey[] {
  const keys: GameKey[] = [];
  if (Math.max(Math.abs(dx), Math.abs(dy)) < PAD_DEAD_ZONE) return keys;
  if (Math.abs(dx) >= Math.abs(dy)) {
    keys.push(dx > 0 ? 'right' : 'left');
    if (allowRun && Math.abs(dx) >= PAD_RUN_DISTANCE) keys.push('run');
  } else {
    keys.push(dy > 0 ? 'down' : 'up');
  }
  return keys;
}
