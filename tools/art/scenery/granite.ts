// Granite walls in the style demo's manner: light fill, dithered shade faces, speckle,
// black crack systems, roofs, water streaks, ledges with tiny trees, diorite, then a black outline.
import { Layer, type Point } from '../layer';
import { colourIndex } from '../palette';
import { seededRandom, randomInt, type Random } from '../random';

export const GRANITE = {
  lit: '#EEEEEE',
  base: '#DDDDDD',
  shade: '#BBBBBB',
  deep: '#999999',
  line: '#888888',
  core: '#666666', // the dark middle of a wide water streak
};

export type ShadeFace = { shape: Point[]; solid?: boolean; colour?: string };
export type Streak = { x: number; y: number; length: number; width: number };
export type Feature = { x: number; y: number; width: number }; // roofs and ledges
export type Blob = { x: number; y: number; radiusX: number; radiusY: number };
export type Crack = { x: number; y: number; length: number };
export type Arch = { centreX: number; centreY: number; radiusX: number; radiusY: number; from: number; to: number; colour?: string; shadow?: boolean };

export type RockOptions = {
  seed: number;
  lit?: Point[][];
  shade?: ShadeFace[];
  cracks?: number; // how many random short cracks
  longCracks?: Crack[];
  lines?: Point[][]; // drawn black edges, like the prow of El Cap
  roofs?: Feature[];
  ledges?: Feature[];
  streaks?: Streak[];
  diorite?: Blob[];
  arches?: Arch[];
  outline?: string;
};

function bounds(shape: Point[], layer: Layer): { left: number; right: number; top: number; bottom: number } {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const [x, y] of shape) {
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  return {
    left: Math.max(0, Math.floor(left)), right: Math.min(layer.width - 1, Math.ceil(right)),
    top: Math.max(0, Math.floor(top)), bottom: Math.min(layer.height - 1, Math.ceil(bottom)),
  };
}

/** Runs `paint` on every pixel that is inside both the rock and `shape`. */
function withinShape(rock: Layer, shape: Point[], paint: (x: number, y: number) => void): void {
  const mask = new Layer(rock.width, rock.height);
  mask.poly(shape, '#000000');
  mask.forEachFilled((x, y) => { if (rock.isSet(x, y)) paint(x, y); });
}

/** A crack wanders downward, sometimes sidestepping, sometimes splitting off a short branch. */
function drawCrack(rock: Layer, random: Random, startX: number, startY: number, length: number, ink: string): void {
  let x = startX;
  let y = startY;
  for (let step = 0; step < length; step++) {
    if (!rock.isSet(x, y)) break;
    rock.px(x, y, ink);
    if (random() < 0.28) x += random() < 0.5 ? 1 : -1;
    y++;
    if (random() < 0.05) {
      let branchX = x;
      let branchY = y;
      for (let k = 0; k < 6; k++) {
        branchX += random() < 0.5 ? 1 : 0;
        branchY++;
        if (rock.isSet(branchX, branchY)) rock.px(branchX, branchY, ink);
      }
    }
  }
}

export function drawRock(target: Layer, shape: Point[], options: RockOptions): void {
  const rock = new Layer(target.width, target.height);
  const random = seededRandom(options.seed);
  const box = bounds(shape, rock);
  rock.poly(shape, GRANITE.base);

  for (const face of options.lit ?? []) withinShape(rock, face, (x, y) => rock.px(x, y, GRANITE.lit));
  for (const face of options.shade ?? []) {
    withinShape(rock, face.shape, (x, y) => {
      // A 50% checker reads as shade without adding a colour.
      if (face.solid || (x + y) % 2 === 0) rock.px(x, y, face.colour ?? GRANITE.shade);
    });
  }

  // Speckle: the grain of the granite.
  const area = (box.right - box.left) * (box.bottom - box.top);
  const shadeIndex = colourIndex(GRANITE.shade);
  for (let i = 0; i < area / 9; i++) {
    const x = box.left + randomInt(random, box.right - box.left + 1);
    const y = box.top + randomInt(random, box.bottom - box.top + 1);
    if (!rock.isSet(x, y)) continue;
    // Speckle on a shaded face goes darker instead of lighter.
    const onShade = rock.get(x, y) === shadeIndex;
    rock.px(x, y, onShade ? GRANITE.deep : random() < 0.55 ? GRANITE.shade : GRANITE.lit);
  }

  // Water streaks: tapering dithered bands, darkest in the middle.
  for (const streak of options.streaks ?? []) {
    for (let j = 0; j < streak.length; j++) {
      const width = Math.max(1, Math.round(streak.width * (1 - j / streak.length) * (0.7 + random() * 0.5)));
      const middle = Math.floor(width / 2);
      for (let i = 0; i < width; i++) {
        const x = streak.x + i + Math.round(Math.sin((streak.y + j) * 0.15) * 1.2);
        const y = streak.y + j;
        if (!rock.isSet(x, y)) continue;
        if ((x + y) % 2 === 0 || i === middle) rock.px(x, y, i === middle && streak.width > 2 ? GRANITE.core : GRANITE.deep);
      }
    }
  }

  // Diorite: the dark blotches of the North America Wall.
  for (const blob of options.diorite ?? []) {
    for (let i = 0; i < blob.radiusX * blob.radiusY * 3; i++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random());
      const x = Math.round(blob.x + Math.cos(angle) * distance * blob.radiusX * (0.8 + 0.4 * Math.sin(angle * 3)));
      const y = Math.round(blob.y + Math.sin(angle) * distance * blob.radiusY);
      if (rock.isSet(x, y)) rock.px(x, y, random() < 0.55 ? '#555555' : GRANITE.core);
    }
  }

  for (let i = 0; i < (options.cracks ?? 0); i++) {
    const x = box.left + randomInt(random, box.right - box.left);
    const y = box.top + randomInt(random, Math.floor((box.bottom - box.top) * 0.8));
    drawCrack(rock, random, x, y, 10 + randomInt(random, 40), random() < 0.6 ? '#000000' : GRANITE.line);
  }
  for (const crack of options.longCracks ?? []) drawCrack(rock, random, crack.x, crack.y, crack.length, '#000000');
  for (const edge of options.lines ?? []) rock.path(edge, '#000000');

  // Roofs: a black lip with dithered shadow under it.
  for (const roof of options.roofs ?? []) {
    for (let i = 0; i < roof.width; i++) {
      const x = roof.x + i;
      if (rock.isSet(x, roof.y)) rock.px(x, roof.y, '#000000');
      for (let j = 1; j < 4; j++) {
        if (rock.isSet(x, roof.y + j) && ((x + j) % 2 === 0 || j === 1)) rock.px(x, roof.y + j, GRANITE.line);
      }
    }
  }

  // Ledges: a grey line with tiny stippled trees on top.
  for (const ledge of options.ledges ?? []) {
    for (let i = 0; i < ledge.width; i++) if (rock.isSet(ledge.x + i, ledge.y)) rock.px(ledge.x + i, ledge.y, GRANITE.line);
    for (let i = 0; i < ledge.width; i += 2) {
      if (random() >= 0.8) continue;
      const height = 1 + randomInt(random, 4);
      for (let j = 1; j <= height; j++) rock.px(ledge.x + i, ledge.y - j, j === height ? '#339900' : '#336600');
    }
  }

  for (const arch of options.arches ?? []) {
    for (let angle = arch.from; angle < arch.to; angle += 0.01) {
      const x = Math.round(arch.centreX + Math.cos(angle) * arch.radiusX);
      const y = Math.round(arch.centreY - Math.sin(angle) * arch.radiusY);
      if (rock.isSet(x, y)) rock.px(x, y, arch.colour ?? '#000000');
      if (arch.shadow && rock.isSet(x, y + 1)) rock.px(x, y + 1, GRANITE.line);
    }
  }

  rock.outline(options.outline ?? '#000000');
  target.blit(rock, 0, 0);
}

/** A pale distant ridge: flat fill, sparse outline-coloured speckle, outline in the same colour. */
export function drawRidge(target: Layer, shape: Point[], fill: string, line: string, seed = 5): void {
  const ridge = new Layer(target.width, target.height);
  ridge.poly(shape, fill);
  const random = seededRandom(seed);
  const box = bounds(shape, ridge);
  for (let i = 0; i < ((box.right - box.left) * (box.bottom - box.top)) / 14; i++) {
    const x = box.left + randomInt(random, box.right - box.left);
    const y = box.top + randomInt(random, box.bottom - box.top);
    if (ridge.isSet(x, y)) ridge.px(x, y, line);
  }
  ridge.outline(line);
  target.blit(ridge, 0, 0);
}

/** Talus: a band of small outlined boulders along the foot of a wall. */
export function drawTalus(target: Layer, left: number, right: number, baseY: number, seed: number): void {
  const random = seededRandom(seed);
  for (let i = 0; i < (right - left) / 5; i++) {
    const radiusX = 2 + randomInt(random, 5);
    const radiusY = 1 + randomInt(random, 3);
    const x = left + randomInt(random, right - left);
    const y = baseY - randomInt(random, 9);
    const boulder = new Layer(radiusX * 2 + 3, radiusY * 2 + 3);
    boulder.ellipse(radiusX + 1, radiusY + 1, radiusX, radiusY, random() < 0.5 ? '#CCCCCC' : '#BBBBBB');
    boulder.px(radiusX, radiusY, '#EEEEEE');
    boulder.outline();
    target.blit(boulder, x - radiusX, y - radiusY);
  }
}

/**
 * A climbing route: a continuous black crack along `points` (bottom to top), with white chalk
 * dabs beside it where the holds are, so the player can see the line the climber will follow.
 */
export function drawRouteLine(target: Layer, points: Point[], seed: number): void {
  const random = seededRandom(seed);
  for (let i = 0; i + 1 < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      target.px(x, y, '#000000');
      target.px(x + 1, y, '#000000'); // 2 px wide, so it reads as the crack
      if (random() < 0.18) target.px(x + (random() < 0.5 ? -1 : 2), y, '#FFFFFF');
    }
  }
}
