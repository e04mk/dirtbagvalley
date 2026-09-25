// The headlamp you own, worn on the climber's head in the evening and at night (the artist's
// climber_headlamp sheet has the same frames as the climber). By day it lies in camp instead.
// Scenes that draw the climber add one of these.

import Phaser from 'phaser';
import type { GameState } from '../sim';
import { hasGfx } from '../engine/gfx';
import { addWalkerSprite, followWalker, climberGfxId } from './walkerSprite';

const HEADLAMP_ID = 'climber_headlamp';
const HEADLAMP_ITEM = 'headlamp';

export function wearsHeadlamp(state: GameState): boolean {
  const dark = state.phase === 'evening' || state.phase === 'night';
  return dark && (state.items[HEADLAMP_ITEM] ?? 0) > 0;
}

export type Headlamp = { update(state: GameState): void };

export function createHeadlamp(scene: Phaser.Scene, climberSprite: Phaser.GameObjects.Sprite, state: GameState): Headlamp {
  const usable = hasGfx(scene, HEADLAMP_ID) && hasGfx(scene, climberGfxId(state.player.gender));
  const overlay = usable ? addWalkerSprite(scene, HEADLAMP_ID) : null;
  return {
    update(current) {
      if (overlay) followWalker(overlay, climberSprite, wearsHeadlamp(current));
    },
  };
}
