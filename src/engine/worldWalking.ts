// The climber's moves in the world view each frame: jump, walk and run, UP or DOWN along a
// ▲/▼ path, DOWN into the camp strip, and walking off an edge into the next place. Leaving a place
// sends 'walk' to the sim and remembers where to stand when the next place appears.

import type { Location } from '../data';
import { act, currentState } from './session';
import { findLocation, locationWidth, hasCampBelow } from './world';
import { climber, moveClimber, startJump } from './climber';
import { wasPressed, isHeld, horizontalDirection } from './input';
import { pathExitNear, arrivalThroughPath } from './pathExits';
import { flash } from './flash';
import { SCREEN_WIDTH } from './layout';
import { t } from '../ui/strings';

const EDGE_MARGIN = 4;          // how close to a closed edge you can walk

// Where to put the climber when the next location's scene starts.
export type Arrival = { x: number; facing: 1 | -1 };
let pendingArrival: Arrival | null = null;
let edgeHintShown = false;

export function takeArrival(): Arrival | null {
  const arrival = pendingArrival;
  pendingArrival = null;
  return arrival;
}

// For moves the sim starts (map travel, a new run): arrive in the middle unless told otherwise.
export function arriveInMiddleUnlessSet(): void {
  if (!pendingArrival) pendingArrival = { x: SCREEN_WIDTH / 2, facing: 1 };
}

export function walkInWorld(location: Location, dt: number, screenLeft: number): void {
  if (wasPressed('jump')) startJump();
  // On a ▲ UP takes the path, on a ▼ DOWN does (before DOWN's usual meaning, the camp strip).
  const path = climber.jump ? null : pathExitNear(location, climber.x);
  if (path && wasPressed(path.side === 'up' ? 'up' : 'down')) {
    pendingArrival = { x: arrivalThroughPath(location.id, path), facing: climber.facing };
    act({ type: 'walk', to: path.to });
    return;
  }
  if (wasPressed('down') && !climber.jump && hasCampBelow(currentState())) {
    climber.place = 'rope_down';
    climber.ropeSeconds = 0;
    climber.worldScreenX = screenLeft;
    return;
  }
  const width = locationWidth(location);
  const leftExit = location.exits.find(exit => exit.side === 'left');
  const rightExit = location.exits.find(exit => exit.side === 'right');
  // With an exit you may step past the edge (which triggers it); without one you stop short.
  const minX = leftExit ? -1 : EDGE_MARGIN;
  const maxX = rightExit ? width + 1 : width - EDGE_MARGIN;
  const direction = horizontalDirection();
  moveClimber(direction, isHeld('run'), dt, minX, maxX);
  hintAtClosedEdge(direction, minX, maxX);

  if (climber.x < 0 && leftExit) leaveThrough(leftExit.to, 'left', leftExit.toScreen);
  else if (climber.x > width && rightExit) leaveThrough(rightExit.to, 'right', rightExit.toScreen);
}

// Walking into an edge with no exit: the rest of the Valley is on the map (M). The hint
// shows once per bump, not every frame you keep pushing.
function hintAtClosedEdge(direction: number, minX: number, maxX: number): void {
  const pushing = (direction < 0 && climber.x <= minX) || (direction > 0 && climber.x >= maxX);
  if (pushing && !edgeHintShown) flash(t('flash_edge_map'));
  edgeHintShown = pushing;
}

// Walking off the end of a location: arrive at the matching edge of the next one.
function leaveThrough(to: string, side: 'left' | 'right', toScreen: number | undefined): void {
  const target = findLocation(to);
  if (side === 'left') {
    const screen = toScreen ?? target.screens - 1;
    pendingArrival = { x: screen * SCREEN_WIDTH + SCREEN_WIDTH - EDGE_MARGIN, facing: -1 };
  } else {
    const screen = toScreen ?? 0;
    pendingArrival = { x: screen * SCREEN_WIDTH + EDGE_MARGIN, facing: 1 };
  }
  // Walking next door costs no time; only the map's 'travel' does.
  act({ type: 'walk', to });
}
