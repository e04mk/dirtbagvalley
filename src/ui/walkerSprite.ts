// Draws anyone who walks along the ground line (the climber, NPCs): the artist's sheet with
// idle/walk/run/jump animations, or a placeholder box. Feet sit at the bottom centre.

import Phaser from 'phaser';
import { textureFor, gfxEntry, hasGfx } from '../engine/gfx';
import { dayOrNightKey } from '../engine/nightTextures';
import { jumpPose } from '../engine/jump';
import type { Jump, JumpPose } from '../engine/jump';
import type { Gender } from '../sim';

export const WALKER_DEPTH = 10;
const PLACEHOLDER_WIDTH = 14;
const PLACEHOLDER_HEIGHT = 32;
const JUMP_POSE_ORDER: JumpPose[] = ['crouch', 'rise', 'tuck', 'fall'];
// Placeholders bob up one pixel as the legs pass (frames 3 and 6 of the cycle).
const PLACEHOLDER_WALK_BOB = [0, 0, -1, 0, 0, -1];

// What a walker is doing this frame.
export type WalkerPose = {
  walkPhase: number;       // 0 when standing
  running: boolean;
  jump: Jump | null;
  facing: 1 | -1;
};

export function climberGfxId(gender: Gender): string {
  return gender === 'f' ? 'climber_f' : 'climber_m';
}

export function addWalkerSprite(scene: Phaser.Scene, gfxId: string): Phaser.GameObjects.Sprite {
  const key = textureFor(scene, gfxId, PLACEHOLDER_WIDTH, PLACEHOLDER_HEIGHT);
  // Walkers stand in front of props and camp things.
  return scene.add.sprite(0, 0, key).setOrigin(0.5, 1).setDepth(WALKER_DEPTH).setData('gfxId', gfxId).setData('dayKey', key);
}

// Places the sprite with its feet at (screenX, groundY) and picks the frame.
export function updateWalkerSprite(sprite: Phaser.GameObjects.Sprite, pose: WalkerPose, screenX: number, groundY: number, night = false): void {
  const gfxId = sprite.getData('gfxId') as string;
  const wantedKey = dayOrNightKey(sprite.scene, sprite.getData('dayKey') as string, night);
  if (sprite.texture.key !== wantedKey) sprite.setTexture(wantedKey);
  const lift = pose.jump ? pose.jump.height : 0;
  let bob = 0;
  if (hasGfx(sprite.scene, gfxId)) {
    sprite.setFrame(frameFor(gfxId, pose));
  } else if (!pose.jump && pose.walkPhase > 0) {
    bob = PLACEHOLDER_WALK_BOB[Math.floor(pose.walkPhase) % PLACEHOLDER_WALK_BOB.length];
  }
  sprite.setFlipX(pose.facing < 0);
  sprite.setPosition(Math.round(screenX), Math.round(groundY + lift + bob));
}

// A layer drawn over a walker with the same frames, like the climber's headlamp: it copies the
// walker's texture frame, position and facing every frame. Only use it when both sheets exist,
// so their frame numbers match.
export function followWalker(overlay: Phaser.GameObjects.Sprite, walker: Phaser.GameObjects.Sprite, shown: boolean): void {
  overlay.setVisible(shown && walker.visible);
  if (!overlay.visible) return;
  // The walker is on its night texture when that differs from its day one; follow suit.
  const night = walker.texture.key !== walker.getData('dayKey');
  const overlayKey = dayOrNightKey(overlay.scene, overlay.getData('dayKey') as string, night);
  if (overlay.texture.key !== overlayKey) overlay.setTexture(overlayKey);
  overlay.setFrame(walker.frame.name);
  overlay.setFlipX(walker.flipX);
  overlay.setPosition(walker.x, walker.y);
  overlay.setDepth(walker.depth + 1);
}

function frameFor(gfxId: string, pose: WalkerPose): number {
  const anims = gfxEntry(gfxId)?.anims ?? {};
  if (pose.jump) {
    const jumpName = jumpPose(pose.jump);
    // One single-frame anim per pose (jump_rise...), or else the 'jump' strip in pose order.
    const poseAnim = anims[`jump_${jumpName}`];
    if (poseAnim) return poseAnim.frames[0];
    if (anims.jump) {
      const poseIndex = JUMP_POSE_ORDER.indexOf(jumpName);
      return anims.jump.frames[Math.min(poseIndex, anims.jump.frames.length - 1)];
    }
  }
  const cycle = pose.running && anims.run ? anims.run : anims.walk;
  if (pose.walkPhase > 0 && cycle) {
    return cycle.frames[Math.floor(pose.walkPhase) % cycle.frames.length];
  }
  return anims.idle?.frames[0] ?? 0;
}
