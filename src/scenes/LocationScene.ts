// The world view (the top 320x168): the current screen of a location, its sign, props and
// people, and the climber walking along the ground line. Walking off an edge cuts to the next
// screen, UP/DOWN take a ▲/▼ path; E acts on the highlighted hotspot.

import Phaser from 'phaser';
import type { Location } from '../data';
import type { SimEvent } from '../sim';
import { currentState, onSimEvents } from '../engine/session';
import { findLocation, screenIndexAt } from '../engine/world';
import { climber } from '../engine/climber';
import { wasPressed } from '../engine/input';
import { updateAmbience } from '../engine/audio/ambience';
import { isModalOpen, currentModal } from '../engine/modal';
import { textureFor, hasGfx } from '../engine/gfx';
import { setNight } from '../engine/screenPalette';
import { COLORS } from '../engine/colors';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';
import { nearestTarget, targetFromHotspot, visibleHotspots, optionsFor } from '../engine/hotspots';
import type { Target } from '../engine/hotspots';
import { interactWith } from '../engine/interact';
import { updateWorldFocus, setNearPath } from '../engine/worldFocus';
import { pathExitNear } from '../engine/pathExits';
import { walkInWorld, takeArrival, arriveInMiddleUnlessSet } from '../engine/worldWalking';
import { handleOverlayKeys } from '../engine/globalKeys';
import { addWalkerSprite, updateWalkerSprite, climberGfxId } from '../ui/walkerSprite';
import { createHighlight } from '../ui/hotspotHighlight';
import type { Highlight } from '../ui/hotspotHighlight';
import { createClimberGear } from '../ui/climberGear';
import type { ClimberGear } from '../ui/climberGear';
import { createPeopleView } from '../ui/peopleView';
import type { PeopleView } from '../ui/peopleView';
import { createPropsView } from '../ui/propsView';
import type { PropsView } from '../ui/propsView';
import { createExitMarkers } from '../ui/exitMarkers';
import type { ExitMarkers } from '../ui/exitMarkers';
import { addLocationSign } from '../ui/locationSign';

export class LocationScene extends Phaser.Scene {
  private location!: Location;
  private shownScreen = -1;
  private shownNight = false;
  private nightSprites = false;
  private background!: Phaser.GameObjects.Image;
  private groundLine!: Phaser.GameObjects.Graphics;
  private props!: PropsView;
  private exitMarkers!: ExitMarkers;
  private people!: PeopleView;
  private highlight!: Highlight;
  private climberSprite!: Phaser.GameObjects.Sprite;
  private climberGear!: ClimberGear;

  constructor() {
    super('Location');
  }

  create(): void {
    const state = currentState();
    this.location = findLocation(state.location);
    this.shownScreen = -1;
    const arrival = takeArrival();
    if (arrival) {
      climber.x = arrival.x;
      climber.facing = arrival.facing;
    }
    climber.jump = null;
    climber.worldGroundY = this.location.groundY;

    this.background = this.add.image(0, 0, '__DEFAULT').setOrigin(0, 0);
    this.groundLine = this.add.graphics();
    const signBottom = addLocationSign(this, this.location.id);
    this.props = createPropsView(this, this.location.props ?? []);
    this.exitMarkers = createExitMarkers(this, this.location);
    this.people = createPeopleView(this, state, this.location.id, this.location.groundY);
    this.climberSprite = addWalkerSprite(this, climberGfxId(state.player.gender));
    this.climberGear = createClimberGear(this, this.climberSprite, state);
    this.highlight = createHighlight(this, signBottom);

    const stopListening = onSimEvents((events, _state, newRun) => this.handleSimEvents(events, newRun));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopListening();
      this.people.destroy();
    });
  }

  update(time: number, deltaMs: number): void {
    // Never step more than 1/20 s, so a stalled tab doesn't teleport the climber.
    const dt = Math.min(0.05, deltaMs / 1000);
    const seconds = time / 1000;
    const state = currentState();
    // In the strip (and climbing up from it) climber.x is a strip position, so keep showing the
    // world screen the rope hangs from.
    const onWorldGround = climber.place === 'world' || climber.place === 'rope_down';
    const worldX = onWorldGround ? climber.x : climber.worldScreenX;
    this.showScreen(screenIndexAt(this.location, worldX), state.phase === 'night');
    const screenLeft = this.shownScreen * SCREEN_WIDTH;

    const inWorld = climber.place === 'world';
    const free = inWorld && !isModalOpen();
    if (free) {
      walkInWorld(this.location, dt, screenLeft);
      handleOverlayKeys(true);
    }

    this.props.update(state, seconds, dt, screenLeft, this.nightSprites, worldX);
    this.people.update(state, dt, screenLeft, free ? climber.x : null, this.nightSprites, this.location.id);
    updateAmbience(this.location, state, inWorld ? climber.x : null, dt);
    const target = free ? this.currentTarget(screenLeft) : null;
    if (target) this.highlight.show(target, screenLeft, seconds, climber.x);
    else this.highlight.hide();
    // The camp strip sets the focus while you're down there.
    if (inWorld) updateWorldFocus(target, this.location.id);
    const pathHere = free ? pathExitNear(this.location, climber.x) : null;
    setNearPath(pathHere ? { to: pathHere.to, side: pathHere.side === 'down' ? 'down' : 'up' } : null);
    this.exitMarkers.update(screenLeft, pathHere ? pathHere.to : null);
    if (target && wasPressed('act')) interactWith(target.name, optionsFor(state, target));

    // The climb scene draws its own climber on the rock.
    this.climberSprite.setVisible(inWorld && currentModal() !== 'climb');
    updateWalkerSprite(this.climberSprite, climber, climber.x - screenLeft, this.location.groundY, this.nightSprites);
    this.climberGear.update(state);
  }

  // Hotspots and people on this screen; the one in front of the climber gets highlighted.
  private currentTarget(screenLeft: number): Target | null {
    const onScreen = (target: Target) => target.right > screenLeft && target.left < screenLeft + SCREEN_WIDTH;
    const targets = [...visibleHotspots(currentState(), this.location.hotspots).map(targetFromHotspot), ...this.people.targets()];
    return nearestTarget(targets.filter(onScreen), climber.x, climber.facing);
  }

  private handleSimEvents(events: SimEvent[], newRun: boolean): void {
    // A new run, or 'moved': we are somewhere else now, so rebuild the scene.
    const moved = events.find(event => event.type === 'moved');
    if (newRun || moved) {
      arriveInMiddleUnlessSet();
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
}
