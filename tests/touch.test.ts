// Phone touch controls: the slide pad turns slides into the right game keys, and the layout keeps
// the picture a whole number of device pixels per art pixel with room left for the controls.
import { describe, expect, it } from 'vitest';
import { padKeys, PAD_DEAD_ZONE, PAD_RUN_DISTANCE } from '../src/engine/touchPadKeys';
import { deviceIntegerScale, touchLayout } from '../src/ui/touchLayout';

describe('slide pad', () => {
  it('does nothing inside the dead zone', () => {
    expect(padKeys(PAD_DEAD_ZONE - 1, 0, true)).toEqual([]);
    expect(padKeys(5, -5, true)).toEqual([]);
  });

  it('walks on a short slide and runs on a long one', () => {
    expect(padKeys(PAD_DEAD_ZONE + 5, 0, true)).toEqual(['right']);
    expect(padKeys(-(PAD_RUN_DISTANCE + 1), 0, true)).toEqual(['left', 'run']);
  });

  it('never runs where Run means rest (the crux)', () => {
    expect(padKeys(PAD_RUN_DISTANCE + 20, 0, false)).toEqual(['right']);
  });

  it('only counts the stronger direction, so a diagonal run stays a run', () => {
    expect(padKeys(PAD_RUN_DISTANCE + 10, 40, true)).toEqual(['right', 'run']);
    expect(padKeys(10, 40, true)).toEqual(['down']);
    expect(padKeys(-10, -30, true)).toEqual(['up']);
  });
});

describe('touch layout', () => {
  it('scales by whole device pixels', () => {
    // 1170 device px wide / 320 = 3.65, so 3 device px per art pixel = 1 CSS px at ratio 3.
    expect(deviceIntegerScale(390, 600, 3)).toBe(1);
    expect(deviceIntegerScale(544, 390, 3)).toBeCloseTo(4 / 3);
    expect(deviceIntegerScale(100, 100, 1)).toBe(1);   // never smaller than one device pixel
  });

  it('upright: picture on top, controls below it, nothing off screen', () => {
    const layout = touchLayout(390, 844, 3);
    expect(layout.game.top).toBe(0);
    expect(layout.keys.top).toBeGreaterThanOrEqual(240 * layout.canvasScale);
    expect(layout.pad.top + layout.pad.height).toBeLessThanOrEqual(844);
    expect(layout.pad.height).toBeGreaterThan(150);
  });

  it('sideways: pad left of the picture, buttons right of it', () => {
    const layout = touchLayout(844, 390, 3);
    const pictureWidth = 320 * layout.canvasScale;
    expect(layout.pad.width).toBeGreaterThanOrEqual(150);
    expect(layout.game.left).toBe(layout.pad.width);
    expect(layout.buttons.left).toBeCloseTo(layout.game.left + pictureWidth);
    expect(240 * layout.canvasScale).toBeLessThanOrEqual(390);
  });
});
