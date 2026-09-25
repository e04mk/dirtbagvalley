// Body poses for the people generator: how far the legs stride, how the body bobs,
// which foot is lifted and what the arms do. Values are in pixels.

export type ArmPose = 'swing' | 'up' | 'back' | 'reachHigh' | 'reachLow' | 'rest';

export type Pose = {
  stride: number; // + puts the front foot ahead; the back foot goes the other way
  bob: number; // -1 lifts the whole body one pixel
  liftBack: number; // how many pixels the back foot is off the ground
  liftFront: number;
  kneeBack: number; // how far the knee bends forward
  kneeFront: number;
  crouch: number; // drops the hips (knees bend)
  lean: number; // shifts torso and head forward (running)
  frontArm: ArmPose;
  backArm: ArmPose | null; // null: hidden behind the body
  armSwing: number; // extra forward/back swing of a hanging arm
  sit: boolean; // sitting on a log: thighs forward, shins down
};

const STAND: Pose = {
  stride: 0, bob: 0, liftBack: 0, liftFront: 0, kneeBack: 0, kneeFront: 0, crouch: 0, lean: 0,
  frontArm: 'swing', backArm: null, armSwing: 0, sit: false,
};

function pose(changes: Partial<Pose>): Pose {
  return { ...STAND, ...changes };
}

// Idle: standing still, then a small breath (shoulders drop a pixel).
export const IDLE: Pose[] = [pose({}), pose({ bob: 0, armSwing: 1 })];

// Walk, 6 frames: an A-shaped stride of ±3 px, the body rises 1 px as the legs pass,
// and the swinging foot is lifted off the ground (from the approved style demo).
export const WALK: Pose[] = [
  pose({ stride: 3 }),
  pose({ stride: 2 }),
  pose({ stride: 0, bob: -1, liftBack: 2 }),
  pose({ stride: -3 }),
  pose({ stride: -2 }),
  pose({ stride: 0, bob: -1, liftFront: 2 }),
];

// Run, 6 frames: a longer stride, a forward lean, bent knees and a big arm swing.
export const RUN: Pose[] = [
  pose({ stride: 5, lean: 1, kneeBack: 1, armSwing: -3 }),
  pose({ stride: 3, lean: 1, bob: -1, liftBack: 2, kneeBack: 2, armSwing: -1 }),
  pose({ stride: 0, lean: 1, bob: -1, liftBack: 3, kneeBack: 3, armSwing: 1 }),
  pose({ stride: -5, lean: 1, kneeFront: 1, armSwing: 3 }),
  pose({ stride: -3, lean: 1, bob: -1, liftFront: 2, kneeFront: 2, armSwing: 1 }),
  pose({ stride: 0, lean: 1, bob: -1, liftFront: 3, kneeFront: 3, armSwing: -1 }),
];

// Jump: crouch (knees forward, arms back), rise (legs straight, hands up above the head),
// tuck (feet pulled up, knees forward) and fall (legs reaching down, slightly apart).
export const JUMP: Pose[] = [
  pose({ crouch: 3, kneeBack: 2, kneeFront: 3, frontArm: 'back' }),
  pose({ stride: -1, frontArm: 'up' }),
  pose({ liftBack: 4, liftFront: 4, kneeBack: 3, kneeFront: 4, frontArm: 'up' }),
  pose({ stride: 2, kneeFront: 1, frontArm: 'up' }),
];

// Climb, 4 frames, facing the rock: hands reach up in turn while the opposite knee steps up.
export const CLIMB: Pose[] = [
  pose({ frontArm: 'reachHigh', backArm: 'reachLow', liftFront: 5, kneeFront: 4 }),
  pose({ bob: -1, frontArm: 'reachLow', backArm: 'reachLow', liftFront: 2, kneeFront: 2, liftBack: 2, kneeBack: 2 }),
  pose({ frontArm: 'reachLow', backArm: 'reachHigh', liftBack: 5, kneeBack: 4 }),
  pose({ bob: -1, frontArm: 'reachLow', backArm: 'reachLow', liftFront: 2, kneeFront: 2, liftBack: 2, kneeBack: 2 }),
];

// Sitting by the fire on a log or a rock: forearms resting on the knees; the second frame nods.
export const SIT: Pose[] = [
  pose({ sit: true, frontArm: 'rest' }),
  pose({ sit: true, frontArm: 'rest', bob: 1 }),
];
