// The benighted climber: sitting huddled on a granite ledge at night, knees up, arms round the
// shins, hood over the beanie, no headlamp (that is why they are stuck). Two frames: still with a
// breath cloud, then shivering one pixel sideways.
import { Layer, outlinedPart } from '../layer';

export const HUDDLE_WIDTH = 34;
export const HUDDLE_HEIGHT = 30;

const JEANS = '#6699CC';
const FLANNEL = '#CC3333';
const PLAID = '#990000';
const HOOD = '#339933';

function limb(layer: Layer, x0: number, y0: number, x1: number, y1: number, width: number, colour: string): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) layer.rect(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), width, 1, colour);
}

export function drawHuddle(shiver: boolean): Layer {
  const frame = new Layer(HUDDLE_WIDTH, HUDDLE_HEIGHT);
  const part = (draw: (layer: Layer) => void) => frame.blit(outlinedPart(HUDDLE_WIDTH, HUDDLE_HEIGHT, draw), 0, 0);

  // The ledge: a slab of granite across the bottom, with a crack and a dithered shadow under the lip.
  part((layer) => layer.rect(1, 24, 32, 5, '#DDDDDD'));
  for (let x = 2; x < 32; x += 2) frame.px(x, 28, '#BBBBBB');
  frame.line(22, 25, 24, 28, '#000000');

  const dx = shiver ? 1 : 0;
  // Legs: thigh up to the knee, shin down to the foot.
  part((layer) => {
    limb(layer, 9 + dx, 21, 17 + dx, 12, 4, JEANS);
    limb(layer, 17 + dx, 12, 19 + dx, 21, 4, JEANS);
    layer.rect(18 + dx, 21, 6, 2, '#663300'); // shoes
  });
  // The body, bent forward over the knees.
  part((layer) => {
    limb(layer, 7 + dx, 22, 11 + dx, 11, 6, FLANNEL);
    layer.forEachFilled((x, y) => { if (x % 3 === 0 || y % 3 === 0) layer.px(x, y, PLAID); });
  });
  // Arms wrapped round the shins.
  part((layer) => {
    limb(layer, 13 + dx, 12, 19 + dx, 16, 2, FLANNEL);
    layer.rect(19 + dx, 15, 2, 2, '#FFCC99');
  });
  // The head, chin on the knees, hood up over the beanie.
  part((layer) => {
    layer.ellipse(15 + dx, 7, 5, 5, HOOD);
    layer.rect(16 + dx, 6, 5, 5, '#FFCC99'); // the face peeking out
  });
  frame.px(19 + dx, 7, '#000000'); // eye
  frame.px(20 + dx, 10, '#993333'); // mouth

  if (!shiver) {
    // A breath cloud in the cold air, in front of the mouth.
    frame.px(23, 9, '#FFFFFF');
    frame.rect(24, 7, 2, 2, '#FFFFFF');
    frame.px(26, 6, '#FFFFFF');
  } else {
    // Little shiver ticks either side.
    frame.px(3, 12, '#FFFFFF');
    frame.px(2, 14, '#FFFFFF');
    frame.px(28, 9, '#FFFFFF');
    frame.px(29, 11, '#FFFFFF');
  }
  return frame;
}
