// The gear drawn on the climber: a backpack and a coiled rope when you own them, and the
// headlamp when you wear it. Each is an artist sheet with the climber's frames (occlusion
// baked in), laid over the climber. Scenes that draw the climber add one of these.

import Phaser from 'phaser';
import type { GameState } from '../sim';
import { hasGfx } from '../engine/gfx';
import { addWalkerSprite, followWalker, climberGfxId } from './walkerSprite';
import { wearsHeadlamp } from './headlamp';

type GearLayer = { gfxId: string; shown: (state: GameState) => boolean };

function owns(state: GameState, itemId: string): boolean {
  return (state.items[itemId] ?? 0) > 0;
}

// Bottom to top: the rope coil sits over the pack, the headlamp over everything.
function layersFor(state: GameState): GearLayer[] {
  const climberId = climberGfxId(state.player.gender);
  return [
    { gfxId: `${climberId}_backpack`, shown: current => owns(current, 'backpack') },
    { gfxId: `${climberId}_rope`, shown: current => owns(current, 'rope') },
    { gfxId: 'climber_headlamp', shown: wearsHeadlamp },
  ];
}

export type ClimberGear = { update(state: GameState): void };

// `only` limits the layers, e.g. the crag climb draws its own rope, so no coil there.
export function createClimberGear(scene: Phaser.Scene, climberSprite: Phaser.GameObjects.Sprite, state: GameState, only?: string[]): ClimberGear {
  const climberUsable = hasGfx(scene, climberGfxId(state.player.gender));
  const layers = layersFor(state)
    .filter(layer => climberUsable && hasGfx(scene, layer.gfxId))
    .filter(layer => !only || only.some(part => layer.gfxId.endsWith(part)))
    .map(layer => ({ layer, overlay: addWalkerSprite(scene, layer.gfxId) }));
  return {
    // Call after the climber has moved, so the gear sits on this frame's body.
    update(current) {
      for (const { layer, overlay } of layers) followWalker(overlay, climberSprite, layer.shown(current));
    },
  };
}
