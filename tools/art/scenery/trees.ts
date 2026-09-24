// Stippled trees like the remake's: noisy clouds of greens with the sky showing through.
// Pines are tall, narrow and dark; black oaks are round and lighter.
import { Layer } from '../layer';
import { randomInt, type Random } from '../random';

const PINE_GREENS = ['#003300', '#336600', '#339900', '#336600', '#669933'];
const OAK_GREENS = ['#336600', '#669933', '#999933', '#CCCC33', '#339900'];
const TRUNK = '#663300';

/** A pine standing on `baseY`, `height` tall and `width` wide at the bottom. */
export function drawPine(target: Layer, centreX: number, baseY: number, height: number, width: number, random: Random): void {
  const tree = new Layer(width + 4, height + 4);
  const middle = width / 2 + 2;
  for (let y = 0; y < height; y++) {
    // The crown widens towards the bottom, a little raggedly.
    const halfWidth = Math.max(1, (width / 2) * Math.pow(y / height, 0.85) * (0.8 + random() * 0.35));
    for (let x = -halfWidth; x <= halfWidth; x++) {
      if (random() >= 0.86) continue; // gaps where the sky shows through
      const shadedSide = x > 0 ? 1 : 0;
      tree.px(middle + x, y + 2, PINE_GREENS[Math.min(4, randomInt(random, 3) + shadedSide)]);
    }
  }
  tree.line(middle, height - 2, middle, height + 3, TRUNK);
  target.blit(tree, centreX - width / 2 - 2, baseY - height - 3);
}

/** A round black oak with a stippled canopy, standing on `baseY`. */
export function drawOak(target: Layer, centreX: number, baseY: number, random: Random): void {
  const tree = new Layer(46, 52);
  for (let i = 0; i < 1400; i++) {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random());
    const x = Math.round(23 + Math.cos(angle) * distance * 21);
    const y = Math.round(20 + Math.sin(angle) * distance * 17);
    if (random() < 0.9) tree.px(x, y, OAK_GREENS[randomInt(random, 5)]);
  }
  tree.rect(22, 34, 3, 18, TRUNK);
  tree.px(21, 36, TRUNK);
  target.blit(tree, centreX - 23, baseY - 51);
}
