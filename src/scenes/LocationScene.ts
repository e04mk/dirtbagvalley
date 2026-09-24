// The world view (the top 320x168): the current screen of a location, its sign, props and
// people, and the climber walking along the ground line. Walking off an edge cuts to the next
// screen; E acts on the highlighted hotspot.

import Phaser from 'phaser';
import type { Location, Prop } from '../data';
import type { SimEvent } from '../sim';
import { checkCondition } from '../sim';
import { currentState, act, onSimEvents } from '../engine/session';
import { findLocation, locationWidth, screenIndexAt, hasCampBelow } from '../engine/world';
import { climber, moveClimber, startJump } from '../engine/climber';
import { wasPressed, isHeld, horizontalDirection } from '../engine/input';
import { isModalOpen } from '../engine/modal';
import { textureFor, hasGfx, gfxEntry, loopingFrame } from '../engine/gfx';
import { dayOrNightKey } from '../engine/nightTextures';
import { setNight } from '../engine/screenPalette';
import { COLORS } from '../engine/colors';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';
import { nearestTarget, targetFromHotspot, visibleHotspots, optionsFor } from '../engine/hotspots';
import type { Target } from '../engine/hotspots';
import { interactWith } from '../engine/interact';
import { setWorldFocus } from '../engine/worldFocus';
import { handleOverlayKeys } from '../engine/globalKeys';
import { addWalkerSprite, updateWalkerSprite, climberGfxId } from '../ui/walkerSprite';
import { createHighlight } from '../ui/hotspotHighlight';
import type { Highlight } from '../ui/hotspotHighlight';
import { createPeopleView } from '../ui/peopleView';
import type { PeopleView } from '../ui/peopleView';

const EDGE_MARGIN = 4;          // how close to a closed edge you can walk
const SIGN_MARGIN = 5;          // the location sign sits this far from the top-right corner
const SIGN_PLACEHOLDER_W = 72;
const SIGN_PLACEHOLDER_H = 20;
const PROP_PLACEHOLDER_SIZE = 16;

// Where to put the climber when the scene starts in a new location.
type Arrival = { x: number; facing: 1 | -1 };
let pendingArrival: Arrival | null = null;

export class LocationScene extends Phaser.Scene {
  private location!: Location;
  private shownScreen = -1;
  private shownNight = false;
  private nightSprites = false;
  private background!: Phaser.GameObjects.Image;
  private groundLine!: Phaser.GameObjects.Graphics;
  private props: { prop: Prop; sprite: Phaser.GameObjects.Sprite }[] = [];
  private people!: PeopleView;
  private highlight!: Highlight;
  private climberSprite!: Phaser.GameObjects.Sprite;

  constructor() {
    super('Location');
  }

  create(): void {
    const state = currentState();
    this.location = findLocation(state.location);
    this.shownScreen = -1;
    if (pendingArrival) {
      climber.x = pendingArrival.x;
      climber.facing = pendingArrival.facing;
      pendingArrival = null;
    }
    climber.jump = null;
    climber.worldGroundY = this.location.groundY;

    this.background = this.add.image(0, 0, '__DEFAULT').setOrigin(0, 0);
    this.groundLine = this.add.graphics();
    this.addSign();
    this.props = (this.location.props ?? []).map(prop => ({
      prop,
      sprite: this.add.sprite(0, prop.y, textureFor(this, prop.gfx, PROP_PLACEHOLDER_SIZE, PROP_PLACEHOLDER_SIZE)).setOrigin(0, 0),
    }));
    this.people = createPeopleView(this, state, this.location.id, this.location.groundY);
    this.climberSprite = addWalkerSprite(this, climberGfxId(state.player.gender));
    this.highlight = createHighlight(this);

    const stopListening = onSimEvents((events, _state, newRun) => this.handleSimEvents(events, newRun));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopListening);
  }

  update(time: number, deltaMs: number): void {
    // Never step more than 1/20 s, so a stalled tab doesn't teleport the climber.
    const dt = Math.min(0.05, deltaMs / 1000);
    const seconds = time / 1000;
    const state = currentState();
    this.showScreen(screenIndexAt(this.location, climber.x), state.phase === 'night');
    const screenLeft = this.shownScreen * SCREEN_WIDTH;

    const inWorld = climber.place === 'world';
    const free = inWorld && !isModalOpen();
    if (free) {
      this.updateWalking(dt);
      handleOverlayKeys(true);
    }

    this.updateProps(seconds, screenLeft);
    this.people.update(state, dt, screenLeft, free ? climber.x : null, this.nightSprites);
    const target = free ? this.currentTarget(screenLeft) : null;
    if (target) this.highlight.show(target, screenLeft, seconds, climber.x);
    else this.highlight.hide();
    // The camp strip sets the focus while you're down there.
    if (inWorld) setWorldFocus(target ? { id: target.id, name: target.name } : null);
    if (target && wasPressed('act')) interactWith(target.name, optionsFor(state, target));

    this.climberSprite.setVisible(inWorld);
    updateWalkerSprite(this.climberSprite, climber, climber.x - screenLeft, this.location.groundY, this.nightSprites);
  }

  private updateWalking(dt: number): void {
    if (wasPressed('jump')) startJump();
    if (wasPressed('down') && !climber.jump && hasCampBelow(currentState())) {
      climber.place = 'hop_down';
      climber.hopSeconds = 0;
      climber.worldScreenX = this.shownScreen * SCREEN_WIDTH;
      return;
    }
    const width = locationWidth(this.location);
    const leftExit = this.location.exits.find(exit => exit.side === 'left');
    const rightExit = this.location.exits.find(exit => exit.side === 'right');
    // With an exit you may step past the edge (which triggers it); without one you stop short.
    const minX = leftExit ? -1 : EDGE_MARGIN;
    const maxX = rightExit ? width + 1 : width - EDGE_MARGIN;
    moveClimber(horizontalDirection(), isHeld('run'), dt, minX, maxX);

    if (climber.x < 0 && leftExit) this.leaveThrough(leftExit.to, 'left', leftExit.toScreen);
    else if (climber.x > width && rightExit) this.leaveThrough(rightExit.to, 'right', rightExit.toScreen);
  }

  // Hotspots and people on this screen; the one in front of the climber gets highlighted.
  private currentTarget(screenLeft: number): Target | null {
    const onScreen = (target: Target) => target.right > screenLeft && target.left < screenLeft + SCREEN_WIDTH;
    const targets = [...visibleHotspots(currentState(), this.location.hotspots).map(targetFromHotspot), ...this.people.targets()];
    return nearestTarget(targets.filter(onScreen), climber.x, climber.facing);
  }

  // Props (like the communal campfire) come from the location data; only this screen's show.
  private updateProps(seconds: number, screenLeft: number): void {
    const state = currentState();
    for (const { prop, sprite } of this.props) {
      // A prop can come and go with the story (the intro raven flies off when shooed).
      const onScreen = prop.x >= screenLeft - sprite.width && prop.x < screenLeft + SCREEN_WIDTH;
      sprite.setVisible(onScreen && checkCondition(state, prop.when));
      sprite.setX(prop.x - screenLeft);
      const dayKey = textureFor(this, prop.gfx, PROP_PLACEHOLDER_SIZE, PROP_PLACEHOLDER_SIZE);
      const key = dayOrNightKey(this, dayKey, this.nightSprites);
      if (sprite.texture.key !== key) sprite.setTexture(key);
      if (prop.anim && hasGfx(this, prop.gfx)) sprite.setFrame(loopingFrame(prop.gfx, prop.anim, seconds));
    }
  }

  // Walking off the end of a location: arrive at the matching edge of the next one.
  private leaveThrough(to: string, side: 'left' | 'right', toScreen: number | undefined): void {
    const target = findLocation(to);
    if (side === 'left') {
      const screen = toScreen ?? target.screens - 1;
      pendingArrival = { x: screen * SCREEN_WIDTH + SCREEN_WIDTH - EDGE_MARGIN, facing: -1 };
    } else {
      const screen = toScreen ?? 0;
      pendingArrival = { x: screen * SCREEN_WIDTH + EDGE_MARGIN, facing: 1 };
    }
    // Walking next door costs no time; only the map's 'travel' does.
    act({ type: 'walk', to });
  }

  private handleSimEvents(events: SimEvent[], newRun: boolean): void {
    // A new run, or 'moved': we are somewhere else now, so rebuild the scene.
    const moved = events.find(event => event.type === 'moved');
    if (newRun || moved) {
      if (!pendingArrival) pendingArrival = { x: SCREEN_WIDTH / 2, facing: 1 };
      climber.place = 'world';
      this.scene.restart();
    }
  }

  // Swaps the background when the climber crosses into another screen, or day turns to night.
  private showScreen(screen: number, night: boolean): void {
    // Use a drawn night background if the artist made one; otherwise remap the day one.
    const nightId = this.location.bgNight[screen];
    const hasNightArt = night && hasGfx(this, nightId);
    // On a drawn night background the sprites need their night copies; otherwise the
    // whole world view is remapped at runtime, sprites included.
    this.nightSprites = hasNightArt;
    setNight('world', night && !hasNightArt ? this.location.id : null);
    if (screen === this.shownScreen && night === this.shownNight) return;
    this.shownScreen = screen;
    this.shownNight = night;

    const id = hasNightArt ? nightId : this.location.bg[screen];
    this.background.setTexture(textureFor(this, id, SCREEN_WIDTH, WORLD_HEIGHT));
    // Missing art: draw the ground line so you can still see where people walk.
    this.groundLine.clear();
    if (!hasGfx(this, id)) {
      this.groundLine.fillStyle(COLORS.green).fillRect(0, this.location.groundY, SCREEN_WIDTH, 1);
    }
  }

  private addSign(): void {
    const id = `sign_${this.location.id}`;
    const entry = gfxEntry(id);
    const width = entry?.w ?? SIGN_PLACEHOLDER_W;
    const height = entry?.h ?? SIGN_PLACEHOLDER_H;
    this.add.image(SCREEN_WIDTH - SIGN_MARGIN - width, SIGN_MARGIN, textureFor(this, id, width, height)).setOrigin(0, 0);
  }
}
