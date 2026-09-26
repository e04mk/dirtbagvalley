// The small animals: the raven (idle, hop, fly) and the chipmunk (idle, run).
// Tiny but expressive, so they read in the camp strip. Side view facing right.
import { Layer, outlinedPart } from '../layer';

const RAVEN = '#222222';
const RAVEN_SHINE = '#555555';

export const RAVEN_WIDTH = 14;
export const RAVEN_HEIGHT = 12;

type RavenPose = { bodyY: number; headTilt: number; wings: 'folded' | 'up' | 'down'; feetDown: boolean };

export function drawRaven(pose: RavenPose): Layer {
  const frame = new Layer(RAVEN_WIDTH, RAVEN_HEIGHT);
  const y = 6 + pose.bodyY;
  frame.blit(outlinedPart(RAVEN_WIDTH, RAVEN_HEIGHT, (part) => {
    part.ellipse(6, y, 3, 2, RAVEN); // body
    part.rect(1, y - 1, 3, 2, RAVEN); // tail feathers
    part.rect(9, y - 3 + pose.headTilt, 2, 2, RAVEN); // head
    part.rect(11, y - 2 + pose.headTilt, 2, 1, RAVEN_SHINE); // the heavy beak, lighter so it reads
    if (pose.wings === 'up') part.poly([[4, y - 1], [7, y - 6], [9, y - 6], [8, y - 1]], RAVEN);
    if (pose.wings === 'down') part.poly([[4, y + 1], [7, y + 4], [9, y + 4], [8, y + 1]], RAVEN);
  }), 0, 0);
  frame.px(10, y - 3 + pose.headTilt, '#FFFFFF'); // the beady eye
  frame.rect(5, y - 1, 3, 1, RAVEN_SHINE); // the sheen on the shoulder
  if (pose.feetDown) {
    frame.px(5, RAVEN_HEIGHT - 1, RAVEN_SHINE);
    frame.px(7, RAVEN_HEIGHT - 1, RAVEN_SHINE);
    frame.px(5, RAVEN_HEIGHT - 2, RAVEN_SHINE);
    frame.px(7, RAVEN_HEIGHT - 2, RAVEN_SHINE);
  }
  return frame;
}

export const RAVEN_IDLE: RavenPose[] = [
  { bodyY: 2, headTilt: 0, wings: 'folded', feetDown: true },
  { bodyY: 2, headTilt: 1, wings: 'folded', feetDown: true }, // cocks its head at your snacks
];
export const RAVEN_HOP: RavenPose[] = [
  { bodyY: 2, headTilt: 0, wings: 'folded', feetDown: true },
  { bodyY: 0, headTilt: 0, wings: 'folded', feetDown: false },
];
// Pecking at your granola: the head dips right down and back.
export const RAVEN_PECK: RavenPose[] = [
  { bodyY: 2, headTilt: 0, wings: 'folded', feetDown: true },
  { bodyY: 2, headTilt: 3, wings: 'folded', feetDown: true },
];
// Unzipping the pack: the beak clamped on the zip pull, tugging back and forth.
export const RAVEN_UNZIP: RavenPose[] = [
  { bodyY: 2, headTilt: 2, wings: 'folded', feetDown: true },
  { bodyY: 2, headTilt: 3, wings: 'up', feetDown: true },
];
// A full flap cycle (up, tucked, down, tucked) so the fly-off reads as real wingbeats, not a
// flutter. Used for the intro raven's fly-off and whenever it is scared off elsewhere.
export const RAVEN_FLY: RavenPose[] = [
  { bodyY: 1, headTilt: 0, wings: 'up', feetDown: false },
  { bodyY: 0, headTilt: 0, wings: 'folded', feetDown: false },
  { bodyY: 1, headTilt: 0, wings: 'down', feetDown: false },
  { bodyY: 0, headTilt: 0, wings: 'folded', feetDown: false },
];

export const CHIPMUNK_WIDTH = 12;
export const CHIPMUNK_HEIGHT = 9;

/** The chipmunk: brown, a dark and a white stripe, a bushy tail cocked back. `step` moves the legs. */
export function drawChipmunk(step: number, tailUp: boolean): Layer {
  const frame = new Layer(CHIPMUNK_WIDTH, CHIPMUNK_HEIGHT);
  frame.blit(outlinedPart(CHIPMUNK_WIDTH, CHIPMUNK_HEIGHT, (part) => {
    if (tailUp) part.poly([[3, 5], [1, 1], [3, 1], [5, 5]], '#996633');
    else part.poly([[3, 5], [0, 4], [1, 2], [4, 4]], '#996633');
    part.ellipse(6, 5, 3, 2, '#996633');
    part.ellipse(9, 4, 2, 2, '#996633'); // round head
    part.px(8, 1, '#996633'); // ear
    part.px(4 + step, 7, '#996633');
    part.px(8 - step, 7, '#996633');
  }), 0, 0);
  frame.rect(4, 4, 4, 1, '#663300'); // the stripes
  frame.rect(4, 5, 4, 1, '#FFFFFF');
  frame.px(10, 3, '#000000'); // eye
  return frame;
}

/** The chipmunk sitting up on its haunches, nibbling something held in its paws, cheeks bulging. */
export function drawNibblingChipmunk(chew: boolean): Layer {
  const frame = new Layer(CHIPMUNK_WIDTH, CHIPMUNK_HEIGHT);
  frame.blit(outlinedPart(CHIPMUNK_WIDTH, CHIPMUNK_HEIGHT, (part) => {
    part.poly([[3, 7], [0, 3], [1, 1], [4, 5]], '#996633'); // tail, curled up behind
    part.ellipse(5, 5, 2, 3, '#996633'); // body, upright
    part.ellipse(7, 2, 2, 2, '#996633'); // head
    part.px(6, 0, '#996633'); // ear
  }), 0, 0);
  frame.rect(4, 4, 1, 3, '#663300'); // the stripes, running up the upright back
  frame.rect(5, 4, 1, 3, '#FFFFFF');
  frame.px(8, 1, '#000000'); // eye
  frame.px(9, chew ? 3 : 2, '#CC9966'); // a crumb of granola at the mouth
  frame.px(8, 4, '#CC9966');
  if (chew) frame.px(7, 3, '#CC9966'); // the cheek bulges as it chews
  return frame;
}
