// The send, shown: the climber climbs the crag face with the climb animation, trailing a rope,
// from Crag.route.x up to route.topY, pauses at the top, and is lowered off (contracts 15).
// It plays over the world view, so the crag's own background shows. E skips it.

import Phaser from 'phaser';
import { crags } from '../data';
import { currentState } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed } from '../engine/input';
import { climber } from '../engine/climber';
import { setClimbStage } from '../engine/climbStage';
import { findLocation } from '../engine/world';
import { hasGfx, gfxEntry, textureFor, loopingFrame } from '../engine/gfx';
import { SCREEN_WIDTH } from '../engine/layout';
import { createClimberGear } from '../ui/climberGear';
import type { ClimberGear } from '../ui/climberGear';
import { addWalkerSprite, climberGfxId, WALKER_DEPTH } from '../ui/walkerSprite';
import { t } from '../ui/strings';

// raiders: animals that got at the food left at the base, shown there after you lower off.
export type ClimbData = { crag: string; raiders?: string[] };

const UP_SECONDS = 1.8;
const TOP_SECONDS = 0.6;
const DOWN_SECONDS = 1.2;
const RAID_SECONDS = 1.8;      // watching the thieves at the base after lowering off
const HAND_REACH = 38;        // from the feet to the raised hands
const HARNESS_HEIGHT = 18;    // where the rope ties in, above the feet
const CHALK_EVERY = 0.7;      // seconds between chalk puffs on the way up
// Cyan with a darker twist every 4th pixel, used if the artist's fx_rope isn't there.
const FALLBACK_ROPE = [0x00cccc, 0x00cccc, 0x00cccc, 0x009999];

// Reads the rope's colours from the artist's 1x4 fx_rope picture.
function readRopeColors(scene: Phaser.Scene): number[] {
  if (!hasGfx(scene, 'fx_rope')) return FALLBACK_ROPE;
  const source = scene.textures.get('fx_rope').getSourceImage() as HTMLImageElement;
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d')!;
  context.drawImage(source, 0, 0);
  const pixels = context.getImageData(0, 0, 1, source.height).data;
  const colors: number[] = [];
  for (let i = 0; i < pixels.length; i += 4) colors.push((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]);
  return colors.length > 0 ? colors : FALLBACK_ROPE;
}

export class ClimbScene extends Phaser.Scene {
  private seconds = 0;
  private baseX = 0;          // screen x of the route
  private groundY = 150;
  private topFeetY = 60;
  private anchorY = 20;
  private rope!: Phaser.GameObjects.Graphics;
  private ropeColors: number[] = [];
  private chalk!: Phaser.GameObjects.Sprite;
  private nextChalkAt = 0;
  private chalkStartedAt = -10;
  private climberSprite!: Phaser.GameObjects.Sprite;
  private climberGear!: ClimberGear;
  private climberId = '';
  private cragId = '';
  private raiders: Phaser.GameObjects.Sprite[] = [];
  private raiderIds: string[] = [];

  constructor() {
    super('Climb');
  }

  create(data: ClimbData): void {
    this.seconds = 0;
    this.cragId = data.crag;
    this.raiderIds = data.raiders ?? [];
    const state = currentState();
    const crag = crags.find(candidate => candidate.id === data.crag);
    const location = findLocation(state.location);
    const route = crag?.route ?? { x: climber.x, topY: 40 };
    // Stand at the foot of the route, so the world view shows the crag's screen.
    climber.x = route.x;
    this.baseX = route.x % SCREEN_WIDTH;
    this.groundY = location.groundY;
    this.anchorY = route.topY;
    this.topFeetY = route.topY + HAND_REACH;
    this.rope = this.add.graphics();
    this.ropeColors = readRopeColors(this);
    // The anchor's ring (its bottom centre) sits at the top of the route.
    if (hasGfx(this, 'fx_anchor')) this.add.image(this.baseX, this.anchorY, 'fx_anchor').setOrigin(0.5, 1);
    this.chalk = this.add.sprite(0, 0, textureFor(this, 'fx_chalk_puff', 9, 9)).setVisible(false).setDepth(WALKER_DEPTH + 1);
    this.nextChalkAt = CHALK_EVERY;
    // The thieves wait out of sight until the climber is back on the ground.
    this.raiders = this.raiderIds.map((id, i) =>
      this.add.sprite(this.baseX + 16 + i * 14, this.groundY, textureFor(this, `animal_${id}`, 12, 10)).setOrigin(0.5, 1).setFlipX(true).setVisible(false));
    this.chalkStartedAt = -10;
    this.climberId = climberGfxId(state.player.gender);
    this.climberSprite = addWalkerSprite(this, this.climberId).setPosition(this.baseX, this.groundY);
    // The pack goes up on your back; the rope is drawn trailing below, not as a coil.
    this.climberGear = createClimberGear(this, this.climberSprite, state, ['_backpack', '_headlamp']);
    setModalHint('climb', t('hint_skip'));
  }

  update(_time: number, deltaMs: number): void {
    this.seconds += Math.min(0.05, deltaMs / 1000);
    const landed = UP_SECONDS + TOP_SECONDS + DOWN_SECONDS;
    const total = landed + (this.raiders.length > 0 ? RAID_SECONDS : 0);
    this.showRaiders(this.seconds >= landed);
    if (wasPressed('act') || this.seconds >= total) {
      setClimbStage(null);
      closeModal('climb');
      this.scene.stop();
      return;
    }
    const lowering = this.seconds > UP_SECONDS + TOP_SECONDS;
    const stage = lowering ? 'lower' : this.seconds > UP_SECONDS ? 'top' : 'up';
    setClimbStage({ crag: this.cragId, stage });
    const feetY = this.feetY();
    this.climberSprite.setY(Math.round(feetY));
    this.setClimbFrame(lowering);
    this.climberGear.update(currentState());
    this.drawRope(feetY, lowering);
    this.updateChalk(feetY, lowering);
  }

  // The raiders at the base eat (chipmunks) or peck (ravens) at the food bag.
  private showRaiders(visible: boolean): void {
    this.raiders.forEach((sprite, i) => {
      sprite.setVisible(visible);
      const id = `animal_${this.raiderIds[i]}`;
      const anim = this.raiderIds[i] === 'raven' ? 'peck' : 'idle';
      if (visible && hasGfx(this, id)) sprite.setFrame(loopingFrame(id, anim, this.seconds));
    });
  }

  // Up at a steady pace, a moment at the top, then lowered back to the ground.
  private feetY(): number {
    if (this.seconds <= UP_SECONDS) {
      return this.groundY + (this.topFeetY - this.groundY) * (this.seconds / UP_SECONDS);
    }
    if (this.seconds <= UP_SECONDS + TOP_SECONDS) return this.topFeetY;
    const down = (this.seconds - UP_SECONDS - TOP_SECONDS) / DOWN_SECONDS;
    return this.topFeetY + (this.groundY - this.topFeetY) * Math.min(1, down);
  }

  // The climb cycle moves only while climbing; lowering off holds one frame.
  private setClimbFrame(lowering: boolean): void {
    const climb = gfxEntry(this.climberId)?.anims?.climb;
    if (!climb || !hasGfx(this, this.climberId)) return;
    const step = lowering ? 0 : Math.floor(this.seconds * climb.fps) % climb.frames.length;
    this.climberSprite.setFrame(climb.frames[step]);
  }

  // Now and then a puff of chalk at the hands while climbing.
  private updateChalk(feetY: number, lowering: boolean): void {
    if (!hasGfx(this, 'fx_chalk_puff')) return;
    if (!lowering && this.seconds >= this.nextChalkAt) {
      this.nextChalkAt = this.seconds + CHALK_EVERY;
      this.chalk.setPosition(this.baseX + 3, Math.round(feetY - HAND_REACH + 4)).setVisible(true);
      this.chalkStartedAt = this.seconds;
    }
    const age = this.seconds - this.chalkStartedAt;
    const frames = gfxEntry('fx_chalk_puff')?.anims?.puff;
    if (!frames || age >= frames.frames.length / frames.fps) {
      this.chalk.setVisible(false);
      return;
    }
    this.chalk.setFrame(frames.frames[Math.floor(age * frames.fps)]);
  }

  // Leading up, the rope trails from the ground to the harness. Lowering off, it runs from the
  // anchor at the top down to the harness, and on down to the belayer at the base.
  private drawRope(feetY: number, lowering: boolean): void {
    const ropeX = this.baseX + 3;
    const harnessY = Math.round(feetY - HARNESS_HEIGHT);
    this.rope.clear();
    if (lowering || this.seconds > UP_SECONDS) this.ropeLine(ropeX, this.anchorY, harnessY);
    this.ropeLine(ropeX, harnessY, this.groundY);
  }

  // A 1 px rope, each pixel coloured from the artist's 4-pixel rope pattern (the twist).
  private ropeLine(x: number, fromY: number, toY: number): void {
    for (let y = fromY; y < toY; y++) {
      this.rope.fillStyle(this.ropeColors[y % this.ropeColors.length]).fillRect(x, y, 1, 1);
    }
  }
}
