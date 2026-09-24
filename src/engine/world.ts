// Small questions about locations that several scenes ask, answered from src/data.

import { locations } from '../data';
import type { Location } from '../data';
import { SCREEN_WIDTH } from './layout';
import { campLocation } from '../sim';
import type { GameState } from '../sim';

export function findLocation(id: string): Location {
  const location = locations.find(candidate => candidate.id === id);
  if (!location) throw new Error(`Unknown location id: ${id}`);
  return location;
}

export function locationWidth(location: Location): number {
  return location.screens * SCREEN_WIDTH;
}

// Which 320-wide screen of a location an x position is on.
export function screenIndexAt(location: Location, x: number): number {
  return Math.max(0, Math.min(location.screens - 1, Math.floor(x / SCREEN_WIDTH)));
}

// You can press down to hop into your camp strip only where your camp is. The sim decides
// where that is (Camp 4 until you are evicted).
export function hasCampBelow(state: GameState): boolean {
  return state.location === campLocation(state);
}
