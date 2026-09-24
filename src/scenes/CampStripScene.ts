// The camp strip (the bottom 320x56): a side cutaway of your campsite that you can hop down
// into from Camp 4. It shows what you own, lets you use the fire, bear box and bed, and draws
// the hop itself, since it is on top of the other areas.

import Phaser from 'phaser';
import { currentState } from '../engine/session';
import { setNight } from '../engine/screenPalette';
import { campLocation } from '../sim';
import { climber, moveClimber, HOP_SECONDS } from '../engine/climber';
import { wasPressed, isHeld, horizontalDirection } from '../engine/input';
import { isModalOpen } from '../engine/modal';
import { textureFor, hasGfx, loopingFrame } from '../engine/gfx';
import { addText, textWidth, setTextColor } from '../engine/font';
import { COLORS } from '../engine/colors';
import { SCREEN_WIDTH, STRIP_Y, STRIP_HEIGHT, STRIP_GROUND_Y } from '../engine/layout';
import { nearestTarget, targetFromHotspot, visibleHotspots, optionsFor } from '../engine/hotspots';
import type { Target } from '../engine/hotspots';
import { interactWith } from '../engine/interact';
import { setWorldFocus } from '../engine/worldFocus';
import { handleOverlayKeys } from '../engine/globalKeys';
import { campStripPlace } from '../engine/campSite';
import { t } from '../ui/strings';
import { addWalkerSprite, updateWalkerSprite, climberGfxId } from '../ui/walkerSprite';
import { STRIP_LAYERS, setFoodIds } from '../ui/campStripLayout';
import { items } from '../data';
import type { StripLayer } from '../ui/campStripLayout';
import { createHighlight } from '../ui/hotspotHighlight';
import type { Highlight } from '../ui/hotspotHighlight';

const STRIP_EDGE_MARGIN = 8;
const HOP_ARC_HEIGHT = 16;   // how high the hop between the areas bulges
const NAME_TAG_ROOM = 16;    // rows a hotspot name tag needs above the thing

export class CampStripScene extends Phaser.Scene {
  private layers: { layer: StripLayer; sprite: Phaser.GameObjects.Sprite }[] = [];
  private clock!: Phaser.GameObjects.BitmapText;
  private clockNight = false;
  private climberSprite!: Phaser.GameObjects.Sprite;
  private highlight!: Highlight;

  constructor() {
    super('CampStrip');
  }

  create(): void {
    // Only the ground gets a placeholder; a missing optional layer would cover the whole strip.
    this.layers = STRIP_LAYERS.filter(layer => layer.id === 'strip_ground' || hasGfx(this, layer.id)).map(layer => ({
      layer,
      sprite: this.add.sprite(0, STRIP_Y, textureFor(this, layer.id, SCREEN_WIDTH, STRIP_HEIGHT)).setOrigin(0, 0),
    }));
    setFoodIds(items.filter(item => item.kind === 'food').map(item => item.id));
    this.clock = addText(this, 0, STRIP_Y + 3, '', COLORS.darkBrown);
    this.clockNight = false;
    this.climberSprite = addWalkerSprite(this, climberGfxId(currentState().player.gender));
    this.highlight = createHighlight(this);
  }

  update(time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    const state = currentState();
    const night = state.phase === 'night';
    this.updateLayers(time / 1000);
    // The strip has no drawn night version, so it is always remapped at runtime.
    setNight('strip', night ? campLocation(state) : null);
    this.updateClock(night);

    const free = climber.place === 'strip' && !isModalOpen();
    if (free) {
      this.updateWalking(dt);
      handleOverlayKeys(false);
    }
    if (climber.place === 'hop_down' || climber.place === 'hop_up') this.updateHop(dt);

    const target = free ? this.currentTarget() : null;
    if (target) this.highlight.show(target, 0, time / 1000, climber.x);
    else this.highlight.hide();
    if (climber.place === 'strip') setWorldFocus(target ? { id: target.id, name: target.name } : null);
    if (target && wasPressed('act')) interactWith(target.name, optionsFor(state, target, campStripPlace().id));

    this.climberSprite.setVisible(climber.place !== 'world');
    if (climber.place === 'strip') {
      updateWalkerSprite(this.climberSprite, climber, climber.x, STRIP_Y + STRIP_GROUND_Y);
    }
  }

  // The day clock sits in the top right. At night it uses a fire colour, which the night
  // remap leaves bright, so it stays readable.
  private updateClock(night: boolean): void {
    const state = currentState();
    this.clock.setText(t('status_day', { day: state.day, phase: t(`phase_${state.phase}`) }));
    this.clock.setX(SCREEN_WIDTH - 4 - textWidth(this.clock.text));
    if (night !== this.clockNight) {
      this.clockNight = night;
      setTextColor(this, this.clock, night ? COLORS.gold : COLORS.darkBrown);
    }
  }

  // The strip's hotspots are in strip rows; the highlight wants screen rows.
  private currentTarget(): Target | null {
    const targets = visibleHotspots(currentState(), campStripPlace().hotspots).map(hotspot => {
      const target = targetFromHotspot(hotspot);
      // The name tag sits above the top edge, so keep that edge low enough for the tag to
      // stay inside the strip instead of covering the status bar.
      return { ...target, top: Math.max(target.top + STRIP_Y, STRIP_Y + NAME_TAG_ROOM), bottom: target.bottom + STRIP_Y };
    });
    return nearestTarget(targets, climber.x, climber.facing);
  }

  // Shows the things you own and animates the fire. Missing art stays a single placeholder.
  private updateLayers(seconds: number): void {
    const state = currentState();
    for (const { layer, sprite } of this.layers) {
      sprite.setVisible(layer.visible(state));
      if (layer.anim && hasGfx(this, layer.id)) sprite.setFrame(loopingFrame(layer.id, layer.anim, seconds));
    }
  }

  private updateWalking(dt: number): void {
    if (wasPressed('up')) {
      climber.place = 'hop_up';
      climber.hopSeconds = 0;
      climber.jump = null;
      return;
    }
    moveClimber(horizontalDirection(), isHeld('run'), dt, STRIP_EDGE_MARGIN, SCREEN_WIDTH - STRIP_EDGE_MARGIN);
  }

  // A short arc from the world's ground line down into the strip, or back up.
  private updateHop(dt: number): void {
    climber.hopSeconds += dt;
    const progress = Math.min(1, climber.hopSeconds / HOP_SECONDS);
    const worldFeet = climber.worldGroundY;
    const stripFeet = STRIP_Y + STRIP_GROUND_Y;
    const down = climber.place === 'hop_down';
    const from = down ? worldFeet : stripFeet;
    const to = down ? stripFeet : worldFeet;
    const feetY = from + (to - from) * progress - Math.sin(progress * Math.PI) * HOP_ARC_HEIGHT;
    const screenX = down ? climber.x - climber.worldScreenX : climber.x;
    updateWalkerSprite(this.climberSprite, climber, screenX, feetY);

    if (progress < 1) return;
    if (down) {
      climber.place = 'strip';
      climber.x = Math.max(STRIP_EDGE_MARGIN, Math.min(SCREEN_WIDTH - STRIP_EDGE_MARGIN, climber.x - climber.worldScreenX));
    } else {
      climber.place = 'world';
      climber.x = climber.worldScreenX + climber.x;
    }
    climber.walkPhase = 0;
  }
}
