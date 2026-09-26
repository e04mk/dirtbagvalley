// Draws a location's props (animated scenery from the data, like Camp 4's fire or the intro
// raven): only the ones on this screen whose condition holds, animated and in night colours.

import Phaser from 'phaser';
import type { Prop } from '../data';
import type { GameState } from '../sim';
import { checkCondition } from '../sim';
import { textureFor, hasGfx, loopingFrame } from '../engine/gfx';
import { dayOrNightKey } from '../engine/nightTextures';
import { SCREEN_WIDTH } from '../engine/layout';
import { createFlyOffs, canFly } from './flyOffs';

const PLACEHOLDER_SIZE = 16;

// awayFromX: where the climber is, so a bird that is shooed flies away from them.
export type PropsView = { update(state: GameState, seconds: number, dt: number, screenLeft: number, night: boolean, awayFromX: number): void };

export function createPropsView(scene: Phaser.Scene, props: Prop[]): PropsView {
  const views = props.map(prop => ({
    prop,
    dayKey: textureFor(scene, prop.gfx, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE),
    sprite: scene.add.sprite(0, prop.y, textureFor(scene, prop.gfx, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE)).setOrigin(0, 0),
    wasThere: false,   // its condition held last frame
    shownOn: -1,       // the screen it was last checked on
  }));
  const flyOffs = createFlyOffs(scene);

  return {
    update(state, seconds, dt, screenLeft, night, awayFromX) {
      for (const view of views) {
        const { prop, dayKey, sprite } = view;
        // A prop can come and go with the story; a bird that goes while you watch flies off.
        const onScreen = prop.x >= screenLeft - sprite.width && prop.x < screenLeft + SCREEN_WIDTH;
        const there = checkCondition(state, prop.when);
        if (onScreen && view.shownOn === screenLeft && view.wasThere && !there && canFly(prop.gfx)) {
          flyOffs.start(prop.gfx, prop.x - screenLeft, prop.y, prop.x >= awayFromX ? 1 : -1);
        }
        view.wasThere = there;
        view.shownOn = screenLeft;
        sprite.setVisible(onScreen && there);
        sprite.setX(prop.x - screenLeft);
        const key = dayOrNightKey(scene, dayKey, night);
        if (sprite.texture.key !== key) sprite.setTexture(key);
        if (prop.anim && hasGfx(scene, prop.gfx)) sprite.setFrame(loopingFrame(prop.gfx, prop.anim, seconds));
      }
      flyOffs.update(dt);
    },
  };
}
