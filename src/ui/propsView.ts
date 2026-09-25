// Draws a location's props (animated scenery from the data, like Camp 4's fire or the intro
// raven): only the ones on this screen whose condition holds, animated and in night colours.

import Phaser from 'phaser';
import type { Prop } from '../data';
import type { GameState } from '../sim';
import { checkCondition } from '../sim';
import { textureFor, hasGfx, loopingFrame } from '../engine/gfx';
import { dayOrNightKey } from '../engine/nightTextures';
import { SCREEN_WIDTH } from '../engine/layout';

const PLACEHOLDER_SIZE = 16;

export type PropsView = { update(state: GameState, seconds: number, screenLeft: number, night: boolean): void };

export function createPropsView(scene: Phaser.Scene, props: Prop[]): PropsView {
  const views = props.map(prop => ({
    prop,
    dayKey: textureFor(scene, prop.gfx, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE),
    sprite: scene.add.sprite(0, prop.y, textureFor(scene, prop.gfx, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE)).setOrigin(0, 0),
  }));

  return {
    update(state, seconds, screenLeft, night) {
      for (const { prop, dayKey, sprite } of views) {
        // A prop can come and go with the story (the intro raven flies off when shooed).
        const onScreen = prop.x >= screenLeft - sprite.width && prop.x < screenLeft + SCREEN_WIDTH;
        sprite.setVisible(onScreen && checkCondition(state, prop.when));
        sprite.setX(prop.x - screenLeft);
        const key = dayOrNightKey(scene, dayKey, night);
        if (sprite.texture.key !== key) sprite.setTexture(key);
        if (prop.anim && hasGfx(scene, prop.gfx)) sprite.setFrame(loopingFrame(prop.gfx, prop.anim, seconds));
      }
    },
  };
}
