// Which part of the climbing animation is playing, for the debug hook: tests take their
// screenshots on the way up and at the top.

export type ClimbStage = { crag: string; stage: 'up' | 'top' | 'lower' };

let current: ClimbStage | null = null;

export function setClimbStage(stage: ClimbStage | null): void {
  current = stage;
}

export function climbStage(): ClimbStage | null {
  return current ? { ...current } : null;
}
