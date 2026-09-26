// Comings and goings: when the time of day changes who is in a place, people walk off the
// nearest edge of their screen instead of vanishing, and newcomers walk in the same way.

import type { Person } from './people';
import { SCREEN_WIDTH } from './layout';

const OFFSCREEN = 12;   // far enough past the edge that the whole sprite is gone

// Just past the left or right edge of the screen that x is on, whichever is closer.
function nearestEdge(x: number): number {
  const screenStart = Math.floor(x / SCREEN_WIDTH) * SCREEN_WIDTH;
  const closerToLeft = x - screenStart < SCREEN_WIDTH / 2;
  return closerToLeft ? screenStart - OFFSCREEN : screenStart + SCREEN_WIDTH + OFFSCREEN;
}

export function sendAway(person: Person): void {
  person.leaving = true;
  person.arriving = false;
  person.chatting = false;
  person.bubble = null;
  person.walkTarget = nearestEdge(person.x);
}

// Leaving people are done once they reach the edge (updatePerson clears their target).
export function hasLeft(person: Person): boolean {
  return person.leaving && person.walkTarget === null;
}

export function walkIn(person: Person): void {
  person.x = nearestEdge(person.home);
  person.arriving = true;
  person.walkTarget = person.home;
}
