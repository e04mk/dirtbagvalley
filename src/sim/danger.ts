// Dangerous places at certain times (coyotes in El Cap Meadow at night): the location's danger
// effect runs when you arrive in one of its phases, and each time a phase passes there in one.

import type { GameState, SimEvent } from './types';
import { applyEffect } from './effects';
import { findLocation } from './lookup';

export function checkDanger(draft: GameState, events: SimEvent[]): void {
  const danger = findLocation(draft.location)?.danger;
  if (danger === undefined || draft.over !== null || draft.chase !== null) return;
  if (danger.phases.includes(draft.phase)) applyEffect(draft, danger.effect, events);
}
