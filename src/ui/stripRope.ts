// The fixed rope between the world's ground line and the camp strip. DOWN rappels the climber
// down it hand over hand, UP climbs back; E or Space finishes the trip at once.

import Phaser from 'phaser';
import { climber, ROPE_SECONDS } from '../engine/climber';
import { wasPressed } from '../engine/input';
import { gfxEntry, hasGfx } from '../engine/gfx';
import { SCREEN_WIDTH, STRIP_Y, STRIP_GROUND_Y } from '../engine/layout';
import { updateWalkerSprite, WALKER_DEPTH } from './walkerSprite';
import { readRopeColors, drawRopeLine } from './ropeColors';

const ROPE_OFFSET_X = 3;          // the climb frames hold the rope 3 px right of the centre
const PIXELS_PER_CLIMB_FRAME = 10; // the hands move once per this many pixels of rope
const STRIP_EDGE_MARGIN = 8;

export type StripRope = {
  update(dt: number, climberSprite: Phaser.GameObjects.Sprite): void;
};

export function createStripRope(scene: Phaser.Scene): StripRope {
  const graphics = scene.add.graphics().setDepth(WALKER_DEPTH - 1);
  const colors = readRopeColors(scene);
  return {
    update(dt, climberSprite) {
      graphics.clear();
      if (climber.place !== 'rope_down' && climber.place !== 'rope_up') return;
      climbRope(dt, climberSprite, graphics, colors);
    },
  };
}

function climbRope(dt: number, sprite: Phaser.GameObjects.Sprite, graphics: Phaser.GameObjects.Graphics, colors: number[]): void {
  const down = climber.place === 'rope_down';
  climber.ropeSeconds += dt;
  if (wasPressed('act') || wasPressed('jump')) climber.ropeSeconds = ROPE_SECONDS;
  const progress = Math.min(1, climber.ropeSeconds / ROPE_SECONDS);
  // Ease in and out, so the climber starts and stops on the rope instead of sliding.
  const eased = progress * progress * (3 - 2 * progress);

  const worldFeet = climber.worldGroundY;
  const stripFeet = STRIP_Y + STRIP_GROUND_Y;
  const from = down ? worldFeet : stripFeet;
  const to = down ? stripFeet : worldFeet;
  const feetY = Math.round(from + (to - from) * eased);
  const screenX = down ? climber.x - climber.worldScreenX : climber.x;

  // The climb frames face the rock (the rope), so they are never mirrored.
  updateWalkerSprite(sprite, { walkPhase: 0, running: false, jump: null, facing: 1 }, screenX, feetY);
  const climb = gfxEntry(sprite.getData('gfxId') as string)?.anims?.climb;
  if (climb && hasGfx(sprite.scene, sprite.getData('gfxId') as string)) {
    const step = Math.floor(Math.abs(feetY - from) / PIXELS_PER_CLIMB_FRAME) % climb.frames.length;
    sprite.setFrame(climb.frames[step]);
  }
  drawRopeLine(graphics, colors, Math.round(screenX) + ROPE_OFFSET_X, worldFeet, stripFeet);

  if (progress < 1) return;
  graphics.clear();
  if (down) {
    climber.place = 'strip';
    climber.x = Math.max(STRIP_EDGE_MARGIN, Math.min(SCREEN_WIDTH - STRIP_EDGE_MARGIN, screenX));
  } else {
    climber.place = 'world';
    climber.x = climber.worldScreenX + climber.x;
  }
  climber.walkPhase = 0;
}
