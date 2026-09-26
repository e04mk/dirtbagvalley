// Where the player's climber is on screen and how it is moving. This is presentation state
// (like a camera position), not game state: the sim only knows which location you are in.

import { newJump, stepJump, canSteer, PLAYER_JUMP_SPEED } from './jump';
import { playSfx, playFootstep } from './audio/sfx';
import type { Jump, JumpEvent } from './jump';

export const WALK_SPEED = 40;            // pixels per second, from the style demo
export const RUN_MULTIPLIER = 2;
const WALK_FRAMES_PER_SECOND = 9;
const WALK_FRAMES_PER_STEP = 2;   // a foot lands every other walk frame
export const HOP_SECONDS = 0.55;         // the hop between Camp 4 and the camp strip

// 'world' is the top view, 'strip' is your camp site below; the hops are the jumps between them.
export type ClimberPlace = 'world' | 'strip' | 'hop_down' | 'hop_up';

export type Climber = {
  x: number;              // location-wide x in the world, strip-local x in the camp strip
  facing: 1 | -1;         // 1 is right
  walkPhase: number;      // counts up while walking; its whole part picks the walk frame
  running: boolean;       // Shift held while walking: use the run cycle
  jump: Jump | null;
  place: ClimberPlace;
  hopSeconds: number;     // time into a hop between the world and the strip
  worldScreenX: number;   // left edge of the world screen the hop started from or lands on
  worldGroundY: number;   // the current location's ground line, where hops start and land
};

export const climber: Climber = {
  x: 160, facing: 1, walkPhase: 0, running: false, jump: null, place: 'world', hopSeconds: 0, worldScreenX: 0, worldGroundY: 150,
};

// Walks along the ground between minX and maxX. Returns a jump event if one happened.
export function moveClimber(direction: number, running: boolean, dt: number, minX: number, maxX: number): JumpEvent | null {
  const speed = WALK_SPEED * (running ? RUN_MULTIPLIER : 1);
  climber.running = running && direction !== 0;
  if (direction !== 0 && canSteer(climber.jump)) {
    climber.facing = direction > 0 ? 1 : -1;
    climber.x = Math.max(minX, Math.min(maxX, climber.x + direction * speed * dt));
    if (!climber.jump) {
      const stepBefore = Math.floor(climber.walkPhase / WALK_FRAMES_PER_STEP);
      climber.walkPhase += dt * WALK_FRAMES_PER_SECOND * (running ? RUN_MULTIPLIER : 1);
      if (Math.floor(climber.walkPhase / WALK_FRAMES_PER_STEP) !== stepBefore) playFootstep();
    }
  } else if (!climber.jump) {
    climber.walkPhase = 0;
  }
  if (!climber.jump) return null;
  const event = stepJump(climber.jump, dt);
  if (event === 'done') climber.jump = null;
  if (event === 'takeoff') playSfx('jump');
  if (event === 'land') playSfx('land');
  return event;
}

export function startJump(): void {
  if (!climber.jump) climber.jump = newJump(PLAYER_JUMP_SPEED);
}

export function isWalking(): boolean {
  return climber.walkPhase > 0 && !climber.jump;
}
