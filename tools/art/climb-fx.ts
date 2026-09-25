// Effects the engine draws over the world: the climbing animation's pieces (contracts section 15: the
// rope's look, a chalk puff, the anchor) and the storm's rain. The engine draws the rope line itself.
import { Layer } from './layer';
import { saveGfx } from './output';

/**
 * fx_rope: a 1×4 tile. The engine draws the rope as a 1 px line and colours its pixels by
 * repeating this tile along the line's length, so the rope shows its twist.
 */
function ropeTile(): Layer {
  const tile = new Layer(1, 4);
  tile.px(0, 0, '#00CCCC');
  tile.px(0, 1, '#00CCCC');
  tile.px(0, 2, '#009999');
  tile.px(0, 3, '#00CCCC');
  return tile;
}

/** A chalk puff, 9×9, in 4 frames: a burst from the hand that spreads and thins out. */
function chalkPuff(): Layer[] {
  const frames: Layer[] = [];
  const sizes = [1, 2, 3, 4];
  sizes.forEach((radius, frame) => {
    const layer = new Layer(9, 9);
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        if (x * x + y * y > radius * radius + 1) continue;
        // Thinner as it spreads: a denser checker early, a sparse one late.
        const keep = frame < 2 || (x + y + frame) % (frame === 2 ? 2 : 3) === 0;
        if (keep) layer.px(4 + x, 4 + y - Math.floor(frame / 2), frame === 0 ? '#FFFFFF' : '#EEEEEE');
      }
    }
    frames.push(layer);
  });
  return frames;
}

/** The anchor: two bolts with hangers, joined by a chain to a ring (lower-off point), 9×9. */
function anchor(): Layer {
  const layer = new Layer(9, 9);
  for (const x of [0, 6]) {
    layer.rect(x, 0, 3, 3, '#000000'); // hanger outline
    layer.rect(x + 1, 1, 1, 1, '#CCCCCC');
  }
  layer.line(2, 2, 4, 6, '#888888'); // the two chains, meeting at the ring
  layer.line(6, 2, 4, 6, '#888888');
  layer.rect(3, 6, 3, 3, '#000000'); // the ring
  layer.px(4, 7, '#CCCCCC');
  return layer;
}

/**
 * fx_rain: a 32×32 tile of rain, transparent between the streaks, in 3 frames that move the streaks
 * down and left. The engine tiles it over the world view in a storm; it loops seamlessly.
 */
function rain(): Layer[] {
  const streaks: [number, number][] = [[3, 2], [19, 6], [11, 14], [27, 18], [6, 24], [22, 28], [15, 30], [30, 9]];
  return [0, 1, 2].map((frame) => {
    const layer = new Layer(32, 32);
    for (const [x, y] of streaks) {
      for (let i = 0; i < 4; i++) {
        // Each streak is 4 px long, slanting down to the left; wrap round the tile edges.
        const px = (x - i - frame * 4 + 64) % 32;
        const py = (y + i * 2 + frame * 11) % 32;
        layer.px(px, py, i < 2 ? '#99CCFF' : '#6699CC');
      }
    }
    return layer;
  });
}

export function buildClimbFx(): void {
  saveGfx('fx_rain', rain(), { anims: { fall: { fps: 10, frames: [0, 1, 2] } } });
  saveGfx('fx_rope', [ropeTile()]);
  saveGfx('fx_chalk_puff', chalkPuff(), { anims: { puff: { fps: 10, frames: [0, 1, 2, 3] } } });
  saveGfx('fx_anchor', [anchor()]);
}
