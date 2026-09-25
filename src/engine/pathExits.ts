// Paths off the ground line: an 'up' exit (▲, like the trail from El Cap Meadow up to the
// Manure Pile) is taken with UP, a 'down' exit (▼, the way back) with DOWN. You must stand
// close to the marker.

import type { Exit, Location } from '../data';
import { findLocation } from './world';
import { SCREEN_WIDTH } from './layout';

const REACH = 12;   // how close to the marker you must stand

export type PathSide = 'up' | 'down';

export function isPathExit(exit: Exit): boolean {
  return (exit.side === 'up' || exit.side === 'down') && exit.x !== undefined;
}

export function pathExitNear(location: Location, x: number): Exit | null {
  return location.exits.find(exit => isPathExit(exit) && Math.abs(exit.x! - x) <= REACH) ?? null;
}

// Where you come out: at the other place's path back to here if it has one, else mid-screen.
export function arrivalThroughPath(fromId: string, exit: Exit): number {
  const target = findLocation(exit.to);
  const wayBack = target.exits.find(back => isPathExit(back) && back.to === fromId);
  if (wayBack?.x !== undefined) return wayBack.x;
  return (exit.toScreen ?? 0) * SCREEN_WIDTH + SCREEN_WIDTH / 2;
}
