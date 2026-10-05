// Today's climbing partner, standing by the fire in the camp strip (state.partnerToday), so
// you can see at a glance that you have someone to climb with.

import Phaser from 'phaser';
import { npcs } from '../data';
import type { GameState } from '../sim';
import { STRIP_Y, STRIP_GROUND_Y } from '../engine/layout';
import { gfxEntry, hasGfx } from '../engine/gfx';
import { addWalkerSprite, updateWalkerSprite } from './walkerSprite';

// On the log bench left of the fire (artist): frame's left edge at x 78, feet one row above the strip ground.
const PARTNER_LEFT = 78;
const PARTNER_FEET = STRIP_GROUND_Y - 1;

export type PartnerView = { update(state: GameState): void };

export function createPartnerView(scene: Phaser.Scene): PartnerView {
  let shownId: string | null = null;
  let sprite: Phaser.GameObjects.Sprite | null = null;

  return {
    update(state) {
      if (state.partnerToday === shownId) return;
      shownId = state.partnerToday;
      sprite?.destroy();
      sprite = null;
      const npc = npcs.find(candidate => candidate.id === shownId);
      if (!npc) return;
      sprite = addWalkerSprite(scene, npc.sprite);
      // Sitting on the bench, facing right into the fire.
      updateWalkerSprite(sprite, { walkPhase: 0, running: false, jump: null, facing: 1 }, PARTNER_LEFT + sprite.width / 2, STRIP_Y + PARTNER_FEET);
      const sit = gfxEntry(npc.sprite)?.anims?.sit;
      if (sit && hasGfx(scene, npc.sprite)) sprite.setFrame(sit.frames[0]);
    },
  };
}
