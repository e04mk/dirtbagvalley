// Starting a chase: an effect with event 'chase_<threat>' puts the threat's chase parameters in
// the state and tells the engine to run the chase scene. chases.ts handles the result.

import type { GameState, SimEvent, ThreatId } from './types';
import { findThreat } from './lookup';

export const chaseEventPrefix = 'chase_';

export function startChase(draft: GameState, threatId: string, events: SimEvent[]): void {
  const threat = findThreat(threatId);
  // One chase at a time; a second threat in the same moment is ignored.
  if (threat === undefined || draft.chase !== null) return;
  const params = { threat: threat.id as ThreatId, difficulty: threat.difficulty, length: threat.length };
  draft.chase = params;
  events.push({ type: 'chase_start', ...params });
}
