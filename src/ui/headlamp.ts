// The headlamp you own, worn on the climber's head in the evening and at night (the artist's
// climber_headlamp sheet has the same frames as the climber). By day it lies in camp instead.
// climberGear.ts draws it.

import type { GameState } from '../sim';

const HEADLAMP_ITEM = 'headlamp';

export function wearsHeadlamp(state: GameState): boolean {
  const dark = state.phase === 'evening' || state.phase === 'night';
  return dark && (state.items[HEADLAMP_ITEM] ?? 0) > 0;
}
