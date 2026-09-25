// The coyote: lean, grey-brown, big pointed ears, a bushy tail held low. Side view facing right,
// 26×16 frames: idle (sniff), walk (a trot), run (a stretched gallop) and a howl, head up.
import { Layer, outlinedPart } from '../layer';

export const COYOTE_WIDTH = 26;
export const COYOTE_HEIGHT = 16;

const COAT = '#999966';
const BACK = '#666633';
const PALE = '#CCCC99';
const GROUND_ROW = COYOTE_HEIGHT - 1;

type CoyotePose = { bodyY: number; legs: [number, number, number, number]; lifts: [number, number, number, number]; headUp: boolean };

export function drawCoyote(pose: CoyotePose): Layer {
  const frame = new Layer(COYOTE_WIDTH, COYOTE_HEIGHT);
  const y = 7 + pose.bodyY;
  const hips = [6, 8, 16, 18]; // back far, back near, front far, front near
  const part = (draw: (layer: Layer) => void) => frame.blit(outlinedPart(COYOTE_WIDTH, COYOTE_HEIGHT, draw), 0, 0);
  // Thin legs as slanted lines from the hip to the paw; far legs darker.
  const leg = (index: number) => part((layer) => {
    const pawX = hips[index] + pose.legs[index];
    layer.line(hips[index], y + 2, pawX, GROUND_ROW - pose.lifts[index], index % 2 === 0 ? BACK : COAT);
  });
  leg(0);
  leg(2);
  part((layer) => {
    layer.ellipse(12, y, 7, 3, COAT); // body
    layer.rect(8, y - 3, 8, 1, BACK); // darker saddle along the back
    layer.poly([[5, y - 1], [0, y + 4], [2, y + 5], [6, y + 1]], COAT); // the bushy tail, held low
    layer.rect(10, y + 2, 6, 1, PALE); // pale belly
  });
  leg(1);
  leg(3);
  const headY = pose.headUp ? y - 6 : y - 3;
  part((layer) => {
    layer.rect(18, headY, 4, 3, COAT); // head
    layer.rect(22, headY + (pose.headUp ? -1 : 1), 3, 2, PALE); // the long muzzle
    layer.px(19, headY - 1, COAT); // the big pointed ears
    layer.px(19, headY - 2, COAT);
    layer.px(21, headY - 1, COAT);
    layer.rect(17, headY + 2, 2, 3, COAT); // neck
  });
  frame.px(21, headY + 1, '#000000'); // eye
  return frame;
}

const stand: CoyotePose = { bodyY: 0, legs: [0, 0, 0, 0], lifts: [0, 0, 0, 0], headUp: false };

export const COYOTE_IDLE: CoyotePose[] = [stand, { ...stand, bodyY: 1 }]; // sniffing, head dipping
export const COYOTE_WALK: CoyotePose[] = [
  { ...stand, legs: [2, -2, -2, 2] },
  { ...stand, lifts: [0, 1, 1, 0] },
  { ...stand, legs: [-2, 2, 2, -2] },
  { ...stand, lifts: [1, 0, 0, 1] },
];
export const COYOTE_RUN: CoyotePose[] = [
  { ...stand, legs: [-4, -3, 4, 5] },
  { ...stand, bodyY: -1, legs: [2, 1, -2, -1], lifts: [2, 2, 2, 2] },
  { ...stand, legs: [-3, -4, 5, 4] },
  { ...stand, bodyY: -1, legs: [1, 2, -1, -2], lifts: [2, 2, 2, 2] },
];
export const COYOTE_HOWL: CoyotePose[] = [{ ...stand, headUp: true }];
