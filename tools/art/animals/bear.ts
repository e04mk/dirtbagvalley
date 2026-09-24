// The black bear (brown-black, big and clumsy), side view facing right, 40×24 frames.
// Walk and run move the legs as thick limbs from hip to paw; the body bobs with the gait.
import { Layer, outlinedPart } from '../layer';

export const BEAR_WIDTH = 40;
export const BEAR_HEIGHT = 24;

const FUR = '#663300';
const FUR_DARK = '#330000';
const MUZZLE = '#CC9966';
const GROUND_ROW = BEAR_HEIGHT - 1; // paws stand on the bottom row

/** One leg: hip at (hipX, hipY), paw at (pawX, GROUND_ROW - lift), 5 px wide. */
type Leg = { hipX: number; pawX: number; lift: number; far: boolean };

type BearPose = { bodyY: number; headY: number; headDown: boolean; legs: Leg[] };

function drawLeg(layer: Layer, leg: Leg, hipY: number): void {
  const pawY = GROUND_ROW - leg.lift;
  const steps = Math.max(1, pawY - hipY);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(leg.hipX + ((leg.pawX - leg.hipX) * i) / steps);
    layer.rect(x, hipY + i, 5, 1, leg.far ? FUR_DARK : FUR); // chunky legs
  }
}

export function drawBear(pose: BearPose): Layer {
  const frame = new Layer(BEAR_WIDTH, BEAR_HEIGHT);
  const hipY = 16 + pose.bodyY;
  // Far legs first, in a darker brown, each outlined on its own.
  for (const leg of pose.legs.filter((l) => l.far)) frame.blit(outlinedPart(BEAR_WIDTH, BEAR_HEIGHT, (part) => drawLeg(part, leg, hipY)), 0, 0);
  frame.blit(outlinedPart(BEAR_WIDTH, BEAR_HEIGHT, (part) => {
    part.ellipse(10, 12 + pose.bodyY, 8, 7, FUR); // rump
    part.ellipse(19, 13 + pose.bodyY, 11, 6, FUR); // belly
    part.ellipse(24, 10 + pose.bodyY, 7, 6, FUR); // the shoulder hump
    part.px(2, 10 + pose.bodyY, FUR); // stubby tail
  }), 0, 0);
  for (const leg of pose.legs.filter((l) => !l.far)) frame.blit(outlinedPart(BEAR_WIDTH, BEAR_HEIGHT, (part) => drawLeg(part, leg, hipY)), 0, 0);
  const headY = pose.headY + (pose.headDown ? 5 : 0);
  frame.blit(outlinedPart(BEAR_WIDTH, BEAR_HEIGHT, (part) => {
    part.ellipse(32, headY, 5, 5, FUR);
    part.rect(35, headY, 4, 3, MUZZLE); // the long tan snout
    part.rect(29, headY - 5, 2, 2, FUR); // ear
  }), 0, 0);
  frame.px(33, headY - 1, '#000000'); // eye
  frame.px(38, headY, '#000000'); // nose
  frame.px(29, headY - 4, FUR_DARK); // inside of the ear
  return frame;
}

const legsAt = (backFar: number, backNear: number, frontFar: number, frontNear: number, lifts: number[] = [0, 0, 0, 0]): Leg[] => [
  { hipX: 6, pawX: 6 + backFar, lift: lifts[0], far: true },
  { hipX: 23, pawX: 23 + frontFar, lift: lifts[2], far: true },
  { hipX: 9, pawX: 9 + backNear, lift: lifts[1], far: false },
  { hipX: 26, pawX: 26 + frontNear, lift: lifts[3], far: false },
];

// Idle: standing, then sniffing with the head a little lower.
export const BEAR_IDLE: BearPose[] = [
  { bodyY: 0, headY: 11, headDown: false, legs: legsAt(0, 0, 0, 0) },
  { bodyY: 0, headY: 12, headDown: false, legs: legsAt(0, 0, 0, 0) },
];

// Walk: a slow amble, diagonal legs moving together, the lifted paw off the ground.
export const BEAR_WALK: BearPose[] = [
  { bodyY: 0, headY: 11, headDown: false, legs: legsAt(2, -2, -2, 2) },
  { bodyY: -1, headY: 10, headDown: false, legs: legsAt(0, 0, 0, 0, [0, 1, 1, 0]) },
  { bodyY: 0, headY: 11, headDown: false, legs: legsAt(-2, 2, 2, -2) },
  { bodyY: -1, headY: 10, headDown: false, legs: legsAt(0, 0, 0, 0, [1, 0, 0, 1]) },
];

// Run: a gallop. Stretched out (front paws reaching, back paws pushing), then bunched up in the air.
export const BEAR_RUN: BearPose[] = [
  { bodyY: 0, headY: 11, headDown: false, legs: legsAt(-4, -5, 4, 5) },
  { bodyY: -2, headY: 9, headDown: false, legs: legsAt(2, 1, -2, -1, [2, 3, 3, 2]) },
  { bodyY: 0, headY: 12, headDown: false, legs: legsAt(-5, -4, 5, 4) },
  { bodyY: -2, headY: 10, headDown: false, legs: legsAt(1, 2, -1, -2, [3, 2, 2, 3]) },
];

// Rummaging in a bin or a bag: head right down, back end up.
export const BEAR_RUMMAGE: BearPose[] = [
  { bodyY: 0, headY: 11, headDown: true, legs: legsAt(0, 0, 1, 1) },
  { bodyY: 0, headY: 12, headDown: true, legs: legsAt(0, 0, 1, 2) },
];
