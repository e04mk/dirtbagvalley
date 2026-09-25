// The rules of the chase mini-game, without any drawing: you run right with a threat behind
// you, jump logs, slide under branches and can drop food to distract it. Pure, so it's testable.

import { viewRandomBetween, viewRandom } from './viewRandom';

// 'jump' obstacles (logs, rocks, guylines: art picked by `art`) are jumped with ↑; low
// branches are slid under with ↓. x is in chase distance (px).
export type Obstacle = { kind: 'jump' | 'branch'; art: number; x: number };

export type ChaseRun = {
  distance: number;          // how far you have run
  length: number;            // how far you need to run to get away
  gap: number;               // px between you and the threat; 0 means caught
  startGap: number;
  threatSpeed: number;
  stumbleSeconds: number;    // slowed down after hitting something
  distractedSeconds: number; // the threat stops to eat dropped food
  airborne: boolean;         // set by the scene from the jump
  sliding: boolean;
  obstacles: Obstacle[];
  nextObstacleAt: number;
};

const START_GAP = 90;
const RUN_SPEED = 85;          // holding right
const JOG_SPEED = 60;          // holding nothing
const SLOW_SPEED = 30;         // holding left
const STUMBLE_SPEED = 20;
const STUMBLE_SECONDS = 0.6;
const DISTRACT_SECONDS = 2.5;
export const PLAYER_SCREEN_X = 200;
const HIT_HALF_WIDTH = 6;

export function newChaseRun(difficulty: number, length: number): ChaseRun {
  return {
    distance: 0, length, gap: START_GAP, startGap: START_GAP,
    threatSpeed: 58 + difficulty * 30,
    stumbleSeconds: 0, distractedSeconds: 0, airborne: false, sliding: false,
    obstacles: [], nextObstacleAt: 140,
  };
}

export function playerSpeed(run: ChaseRun, direction: number): number {
  if (run.stumbleSeconds > 0) return STUMBLE_SPEED;
  if (direction > 0) return RUN_SPEED;
  if (direction < 0) return SLOW_SPEED;
  return JOG_SPEED;
}

export function distract(run: ChaseRun): void {
  run.distractedSeconds = DISTRACT_SECONDS;
}

// One step. Returns 'escaped', 'caught' or null while still running.
export function stepChase(run: ChaseRun, direction: number, dt: number): 'escaped' | 'caught' | null {
  const speed = playerSpeed(run, direction);
  const before = run.distance;
  run.distance += speed * dt;
  run.stumbleSeconds = Math.max(0, run.stumbleSeconds - dt);
  run.distractedSeconds = Math.max(0, run.distractedSeconds - dt);
  const threat = run.distractedSeconds > 0 ? 0 : run.threatSpeed;
  run.gap = Math.min(run.startGap * 1.5, run.gap + (speed - threat) * dt);

  // New obstacles appear ahead, just off the right edge of the screen.
  while (run.nextObstacleAt < run.distance + 200 && run.nextObstacleAt < run.length - 40) {
    const kind = viewRandom() < 0.65 ? 'jump' : 'branch';
    run.obstacles.push({ kind, art: Math.floor(viewRandom() * 1000), x: run.nextObstacleAt });
    run.nextObstacleAt += viewRandomBetween(110, 210);
  }
  for (const obstacle of run.obstacles) {
    const crossed = obstacle.x >= before - HIT_HALF_WIDTH && obstacle.x < run.distance + HIT_HALF_WIDTH;
    const dodged = obstacle.kind === 'branch' ? run.sliding : run.airborne;
    if (crossed && !dodged && run.stumbleSeconds === 0) run.stumbleSeconds = STUMBLE_SECONDS;
  }
  run.obstacles = run.obstacles.filter(obstacle => obstacle.x > run.distance - PLAYER_SCREEN_X - 20);

  if (run.gap <= 0) return 'caught';
  if (run.distance >= run.length) return 'escaped';
  return null;
}

// How well it went, 0-1: how much of the head start you kept.
export function chaseQuality(run: ChaseRun): number {
  return Math.max(0, Math.min(1, run.gap / run.startGap));
}
