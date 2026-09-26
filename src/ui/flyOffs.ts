// Birds taking off: when a raven is shooed away (or leaves after a raid) it flaps up and away
// off the screen with its 'fly' animation, instead of just vanishing. Screen coordinates.

import Phaser from 'phaser';
import { textureFor, hasGfx, gfxEntry, loopingFrame } from '../engine/gfx';
import { SCREEN_WIDTH } from '../engine/layout';
import { WALKER_DEPTH } from './walkerSprite';

const FLY_SPEED = 70;        // px per second sideways
const CLIMB_SPEED = 45;      // px per second upwards
const OFFSCREEN = 20;

type Flight = { gfxId: string; sprite: Phaser.GameObjects.Sprite; x: number; y: number; direction: 1 | -1; seconds: number };

export type FlyOffs = {
  start(gfxId: string, x: number, y: number, direction: 1 | -1): void;
  update(dt: number): void;
  count(): number;
};

// Only animals with a 'fly' animation can fly off.
export function canFly(gfxId: string): boolean {
  return gfxEntry(gfxId)?.anims?.fly !== undefined;
}

// x, y is the bird's top left corner, where the prop was drawn.
export function createFlyOffs(scene: Phaser.Scene): FlyOffs {
  let flights: Flight[] = [];

  return {
    start(gfxId, x, y, direction) {
      const sprite = scene.add.sprite(x, y, textureFor(scene, gfxId, 14, 12)).setOrigin(0, 0).setDepth(WALKER_DEPTH + 2);
      // Sprites face right; flip when flying left.
      sprite.setFlipX(direction < 0);
      flights.push({ gfxId, sprite, x, y, direction, seconds: 0 });
    },
    update(dt) {
      for (const flight of flights) {
        flight.seconds += dt;
        flight.x += flight.direction * FLY_SPEED * dt;
        flight.y -= CLIMB_SPEED * dt;
        flight.sprite.setPosition(Math.round(flight.x), Math.round(flight.y));
        if (hasGfx(scene, flight.gfxId)) flight.sprite.setFrame(loopingFrame(flight.gfxId, 'fly', flight.seconds));
      }
      const gone = flights.filter(flight => flight.x < -OFFSCREEN || flight.x > SCREEN_WIDTH + OFFSCREEN || flight.y < -OFFSCREEN);
      for (const flight of gone) flight.sprite.destroy();
      flights = flights.filter(flight => !gone.includes(flight));
    },
    count() {
      return flights.length;
    },
  };
}
