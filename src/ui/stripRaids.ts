// Raids, shown live in the camp strip (contracts 16): the raider walks in from the edge, eats or
// rummages at its target (a chipmunk at the snack bag, a raven at the pack, a bear at the tent),
// then leaves (a raven flies off). The sim has already taken the food; this is the show. Walk
// up to a chipmunk and it runs off.

import Phaser from 'phaser';
import { textureFor, hasGfx, loopingFrame } from '../engine/gfx';
import { STRIP_Y, STRIP_GROUND_Y, SCREEN_WIDTH } from '../engine/layout';
import { WALKER_DEPTH } from './walkerSprite';
import { createFlyOffs, canFly } from './flyOffs';

type RaiderLook = { targetX: number; speed: number; eatAnim: string; w: number; h: number; scaredBy: number };

// Where each raider goes, how fast, and which animation it eats with.
const RAIDERS: Record<string, RaiderLook> = {
  chipmunk: { targetX: 206, speed: 40, eatAnim: 'nibble', w: 12, h: 9, scaredBy: 22 },
  raven: { targetX: 195, speed: 30, eatAnim: 'unzip', w: 14, h: 12, scaredBy: 0 },
  bear: { targetX: 52, speed: 16, eatAnim: 'rummage', w: 40, h: 24, scaredBy: 0 },
};
const EAT_SECONDS = 3.5;
const FLEE_SPEED = 70;

type Raid = {
  by: string;
  look: RaiderLook;
  sprite: Phaser.GameObjects.Sprite;
  x: number;
  from: number;               // the edge it came in from, and leaves by
  stage: 'in' | 'eat' | 'out';
  eatLeft: number;
  speed: number;
};

export type StripRaids = {
  start(by: string): void;
  update(dt: number, seconds: number, climberX: number | null): void;
  busy(): boolean;
};

export function createStripRaids(scene: Phaser.Scene): StripRaids {
  let raids: Raid[] = [];
  const feetY = STRIP_Y + STRIP_GROUND_Y;
  const flyOffs = createFlyOffs(scene);

  return {
    start(by) {
      const look = RAIDERS[by];
      if (!look) return;
      // Come in from the nearer edge, like it just walked out of the woods.
      const from = look.targetX < SCREEN_WIDTH / 2 ? -look.w : SCREEN_WIDTH + look.w;
      const sprite = scene.add.sprite(from, feetY, textureFor(scene, `animal_${by}`, look.w, look.h))
        .setOrigin(0.5, 1).setDepth(WALKER_DEPTH - 1);
      raids.push({ by, look, sprite, x: from, from, stage: 'in', eatLeft: EAT_SECONDS, speed: look.speed });
    },
    update(dt, seconds, climberX) {
      for (const raid of raids) step(raid, dt, climberX);
      for (const raid of raids) draw(raid, seconds);
      // Birds don't walk home: they take off from where they are.
      const fliers = raids.filter(raid => raid.stage === 'out' && canFly(`animal_${raid.by}`));
      for (const raid of fliers) {
        const direction = raid.from < raid.x ? -1 : 1;
        flyOffs.start(`animal_${raid.by}`, Math.round(raid.x - raid.look.w / 2), feetY - raid.look.h, direction);
        raid.x = raid.from;
      }
      flyOffs.update(dt);
      const gone = raids.filter(raid => raid.stage === 'out' && Math.abs(raid.x - raid.from) < 2);
      for (const raid of gone) raid.sprite.destroy();
      raids = raids.filter(raid => !gone.includes(raid));
    },
    busy() {
      return raids.length > 0 || flyOffs.count() > 0;
    },
  };
}

function step(raid: Raid, dt: number, climberX: number | null): void {
  // A chipmunk bolts when you come close; bigger raiders don't care.
  if (raid.look.scaredBy > 0 && climberX !== null && raid.stage !== 'out' && Math.abs(climberX - raid.x) < raid.look.scaredBy) {
    raid.stage = 'out';
    raid.speed = FLEE_SPEED;
  }
  if (raid.stage === 'in') {
    raid.x = moveToward(raid.x, raid.look.targetX, raid.speed * dt);
    if (raid.x === raid.look.targetX) raid.stage = 'eat';
  } else if (raid.stage === 'eat') {
    raid.eatLeft -= dt;
    if (raid.eatLeft <= 0) raid.stage = 'out';
  } else {
    raid.x = moveToward(raid.x, raid.from, raid.speed * dt);
  }
}

function draw(raid: Raid, seconds: number): void {
  const id = `animal_${raid.by}`;
  const heading = raid.stage === 'out' ? raid.from - raid.x : raid.look.targetX - raid.x;
  // Sprites face right; flip when walking left.
  if (heading !== 0) raid.sprite.setFlipX(heading < 0);
  raid.sprite.setX(Math.round(raid.x));
  if (!hasGfx(raid.sprite.scene, id)) return;
  const anim = raid.stage === 'eat' ? raid.look.eatAnim : 'walk';
  raid.sprite.setFrame(loopingFrame(id, anim, seconds));
}

function moveToward(from: number, to: number, step: number): number {
  if (Math.abs(to - from) <= step) return to;
  return from + Math.sign(to - from) * step;
}
