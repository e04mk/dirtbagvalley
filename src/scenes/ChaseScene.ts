// The chase: a side-scroller over the world view. Run right (→), jump logs and rocks (↑ or
// Space), slide under branches (↓), drop food (F) to distract the bear. The result, including
// how much food you threw, goes to the sim as chase_result.

import Phaser from 'phaser';
import { items, threats } from '../data';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed, isHeld, horizontalDirection } from '../engine/input';
import { newJump, stepJump, PLAYER_JUMP_SPEED } from '../engine/jump';
import { playSfx } from '../engine/audio/sfx';
import type { Jump } from '../engine/jump';
import { newChaseRun, stepChase, chaseQuality, distract, playerSpeed, PLAYER_SCREEN_X } from '../engine/chaseRun';
import type { ChaseRun, Obstacle } from '../engine/chaseRun';
import { setChaseFinisher } from '../engine/chaseControl';
import { flash } from '../engine/flash';
import { textureFor, hasGfx, loopingFrame, gfxEntry } from '../engine/gfx';
import { COLORS } from '../engine/colors';
import { SCREEN_WIDTH, WORLD_HEIGHT, DEFAULT_GROUND_Y } from '../engine/layout';
import { createClimberGear } from '../ui/climberGear';
import type { ClimberGear } from '../ui/climberGear';
import { addWalkerSprite, updateWalkerSprite, climberGfxId, WALKER_DEPTH } from '../ui/walkerSprite';
import { t } from '../ui/strings';

export type ChaseData = { threat: string; difficulty: number; length: number };

const GROUND_Y = DEFAULT_GROUND_Y;
const FAR_SCROLL = 0.35;                   // the far layer moves slower: parallax
const SLIDE_CROUCH: Jump = newJump(0);     // the crouch pose, reused for sliding
// The forest look, unless the threat names its own (Threat.background and Threat.obstacles):
// the ranger chases you through Camp 4, the coyote across the meadow.
const DEFAULT_BACKGROUND = 'chase';
const DEFAULT_OBSTACLES = ['chase_log', 'chase_rock'];

// Two copies of a 320-wide layer side by side, moved together, tile it without a seam.
type Layer = { day: string; images: Phaser.GameObjects.Image[] };

export class ChaseScene extends Phaser.Scene {
  private run!: ChaseRun;
  private threatId = 'bear';
  private jump: Jump | null = null;
  private walkPhase = 0;
  private droppedFood = 0;
  private done = false;
  private far!: Layer;
  private near!: Layer;
  private obstacleShapes!: Phaser.GameObjects.Graphics;
  private obstacleSprites: Phaser.GameObjects.Image[] = [];
  private climberSprite!: Phaser.GameObjects.Sprite;
  private climberGear!: ClimberGear;
  private threatSprite!: Phaser.GameObjects.Sprite;

  constructor() {
    super('Chase');
  }

  create(data: ChaseData): void {
    this.threatId = data.threat;
    this.run = newChaseRun(data.difficulty, data.length);
    this.jump = null;
    this.walkPhase = 0;
    this.droppedFood = 0;
    this.done = false;
    this.obstacleSprites = [];
    // Back to front: far hills, near trees, obstacles, then the runners.
    const background = this.threat()?.background ?? DEFAULT_BACKGROUND;
    this.far = this.addLayer(`${background}_far`);
    this.near = this.addLayer(`${background}_near`);
    this.obstacleShapes = this.add.graphics();
    this.threatSprite = this.add.sprite(0, GROUND_Y, textureFor(this, this.threatGfx(), 40, 24)).setOrigin(0.5, 1).setDepth(WALKER_DEPTH);
    this.climberSprite = addWalkerSprite(this, climberGfxId(currentState().player.gender));
    this.climberGear = createClimberGear(this, this.climberSprite, currentState());
    setModalHint('chase', t('hint_chase'));
    flash(this.threat()?.startText ?? t(`chase_start_${data.threat}`));
    setChaseFinisher(success => this.finish(success));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => setChaseFinisher(null));
  }

  update(time: number, deltaMs: number): void {
    if (this.done) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    if (!this.jump && (wasPressed('up') || wasPressed('jump'))) this.jump = newJump(PLAYER_JUMP_SPEED);
    if (wasPressed('drop')) this.dropFood();
    const jumpEvent = this.jump ? stepJump(this.jump, dt) : null;
    if (jumpEvent === 'takeoff') playSfx('jump');
    if (jumpEvent === 'done') this.jump = null;
    this.run.airborne = this.jump !== null && this.jump.phase === 'air';
    this.run.sliding = !this.jump && isHeld('down');

    const direction = horizontalDirection();
    const result = stepChase(this.run, direction, dt);
    this.walkPhase += dt * playerSpeed(this.run, direction) / 6;
    this.draw(time / 1000);
    if (result === 'escaped') this.finish(true);
    if (result === 'caught') this.finish(false);
  }

  private threat() {
    return threats.find(threat => threat.id === this.threatId);
  }

  // An animal chases as animal_<animal>; a person (the ranger) with the threat's own sprite.
  private threatGfx(): string {
    const threat = this.threat();
    if (threat?.sprite) return threat.sprite;
    return threat?.animal ? `animal_${threat.animal}` : `npc_${this.threatId}`;
  }

  // Running if the art has it, else walking fast; a bear stops to rummage in dropped food.
  private threatAnim(): string {
    const anims = gfxEntry(this.threatGfx())?.anims ?? {};
    if (this.run.distractedSeconds > 0 && anims.rummage) return 'rummage';
    return anims.run ? 'run' : 'walk';
  }

  private addLayer(day: string): Layer {
    const key = textureFor(this, day, SCREEN_WIDTH, WORLD_HEIGHT);
    const images = [0, 1].map(i => this.add.image(i * SCREEN_WIDTH, 0, key).setOrigin(0, 0));
    return { day, images };
  }

  private placeLayer(layer: Layer, scrolled: number, night: boolean): void {
    const nightId = `${layer.day}_night`;
    const id = night && hasGfx(this, nightId) ? nightId : layer.day;
    const key = textureFor(this, id, SCREEN_WIDTH, WORLD_HEIGHT);
    const offset = Math.floor(scrolled) % SCREEN_WIDTH;
    layer.images.forEach((image, i) => {
      if (image.texture.key !== key) image.setTexture(key);
      image.setX(i * SCREEN_WIDTH - offset);
    });
  }

  // Throwing food behind you stops the bear for a moment. The sim takes the food at the end.
  private dropFood(): void {
    const state = currentState();
    const carried = items
      .filter(item => item.kind === 'food')
      .reduce((total, item) => total + (state.items[item.id] ?? 0), 0);
    if (this.droppedFood >= carried) {
      flash(t('chase_no_food'));
      return;
    }
    this.droppedFood++;
    distract(this.run);
  }

  private finish(success: boolean): void {
    if (this.done) return;
    this.done = true;
    // The sim has the last word (thrown food can still save you), so the outcome text is shown
    // when its chase_over event arrives, not here.
    closeModal('chase');
    this.scene.stop();
    // After the scene is gone, so any dialogue or end screen the result brings can open.
    act({ type: 'chase_result', success, quality: success ? chaseQuality(this.run) : 0, droppedFood: this.droppedFood });
  }

  private draw(seconds: number): void {
    const night = currentState().phase === 'night';
    this.placeLayer(this.far, this.run.distance * FAR_SCROLL, night);
    this.placeLayer(this.near, this.run.distance, night);
    this.drawObstacles();

    const pose = { walkPhase: this.walkPhase + 1, running: true, jump: this.run.sliding ? SLIDE_CROUCH : this.jump, facing: 1 as const };
    updateWalkerSprite(this.climberSprite, pose, PLAYER_SCREEN_X, GROUND_Y, night);
    this.climberGear.update(currentState());
    this.threatSprite.setPosition(Math.round(PLAYER_SCREEN_X - 16 - this.run.gap), GROUND_Y);
    const gfx = this.threatGfx();
    if (hasGfx(this, gfx)) this.threatSprite.setFrame(loopingFrame(gfx, this.threatAnim(), seconds));
  }

  // Logs and rocks are the artist's sprites; a low branch is drawn as a dark bar at head height.
  private drawObstacles(): void {
    for (const sprite of this.obstacleSprites) sprite.destroy();
    this.obstacleSprites = [];
    this.obstacleShapes.clear();
    for (const obstacle of this.run.obstacles) {
      const x = Math.round(PLAYER_SCREEN_X + obstacle.x - this.run.distance);
      if (x < -30 || x > SCREEN_WIDTH + 30) continue;
      this.drawObstacle(obstacle, x);
    }
  }

  private drawObstacle(obstacle: Obstacle, x: number): void {
    if (obstacle.kind === 'jump') {
      const choices = this.threat()?.obstacles ?? DEFAULT_OBSTACLES;
      const id = choices[obstacle.art % choices.length];
      const key = textureFor(this, id, gfxEntry(id)?.w ?? 20, gfxEntry(id)?.h ?? 10);
      this.obstacleSprites.push(this.add.image(x, GROUND_Y, key).setOrigin(0.5, 1));
      return;
    }
    this.obstacleShapes.fillStyle(COLORS.black).fillRect(x - 14, GROUND_Y - 34, 28, 4);
    this.obstacleShapes.fillStyle(COLORS.darkPine).fillRect(x - 13, GROUND_Y - 33, 26, 2);
  }
}
