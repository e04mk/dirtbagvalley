// The jump from TASK.md section 4, ported from stepJump() in the style demo:
// a short crouch, a ballistic arc (with an optional hang at the top), then a landing crouch.

export const GRAVITY = 430;             // pixels per second per second
export const PLAYER_JUMP_SPEED = -128;  // pixels per second, upwards is negative
const CROUCH_SECONDS = 0.11;
const LANDING_SECONDS = 0.13;

export type JumpPhase = 'crouch' | 'air' | 'land';
export type JumpPose = 'crouch' | 'rise' | 'tuck' | 'fall';
export type JumpEvent = 'takeoff' | 'land' | 'done';

export type Jump = {
  phase: JumpPhase;
  secondsInPhase: number;
  height: number;          // offset from the ground, negative is up
  verticalSpeed: number;
  takeoffSpeed: number;
  hangSeconds: number;     // how long to float at the top (Skye does this when bouldering)
  hangLeft: number;
  hasHung: boolean;
};

export function newJump(takeoffSpeed: number, hangSeconds = 0): Jump {
  return {
    phase: 'crouch', secondsInPhase: 0, height: 0, verticalSpeed: 0,
    takeoffSpeed, hangSeconds, hangLeft: 0, hasHung: false,
  };
}

// Advances the jump by dt seconds. Returns an event on the frame something happens,
// so the caller can play a sound; 'done' means the jump is over.
export function stepJump(jump: Jump, dt: number): JumpEvent | null {
  jump.secondsInPhase += dt;
  if (jump.phase === 'crouch') {
    if (jump.secondsInPhase >= CROUCH_SECONDS) {
      jump.phase = 'air';
      jump.secondsInPhase = 0;
      jump.verticalSpeed = jump.takeoffSpeed;
      return 'takeoff';
    }
  } else if (jump.phase === 'air') {
    const reachedTop = jump.verticalSpeed >= 0;
    if (jump.hangSeconds > 0 && !jump.hasHung && reachedTop) {
      jump.hasHung = true;
      jump.hangLeft = jump.hangSeconds;
    }
    if (jump.hangLeft > 0) {
      jump.hangLeft -= dt;
      jump.verticalSpeed = 0;
    } else {
      jump.height += jump.verticalSpeed * dt;
      jump.verticalSpeed += GRAVITY * dt;
    }
    if (jump.height >= 0 && jump.verticalSpeed > 0) {
      jump.height = 0;
      jump.phase = 'land';
      jump.secondsInPhase = 0;
      return 'land';
    }
  } else if (jump.secondsInPhase >= LANDING_SECONDS) {
    return 'done';
  }
  return null;
}

// Which drawing to show: rising with arms up, tucked at the top, legs reaching down to fall.
export function jumpPose(jump: Jump): JumpPose {
  if (jump.phase !== 'air') return 'crouch';
  if (jump.hangLeft > 0) return 'rise';
  if (jump.verticalSpeed < -45) return 'rise';
  if (jump.verticalSpeed > 45) return 'fall';
  return 'tuck';
}

// You can only steer while in the air or walking, not while crouching to jump or land.
export function canSteer(jump: Jump | null): boolean {
  return jump === null || jump.phase === 'air';
}
