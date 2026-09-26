// Draws the people in a location (sprite and speech bubble each), moves them, lets them bark,
// and offers them as things to talk to. Used by the Location scene.

import Phaser from 'phaser';
import type { GameState } from '../sim';
import { peopleAt, updatePerson, updateBarks, setCurrentPeople } from '../engine/people';
import type { Person } from '../engine/people';
import { updateExchanges, stopExchange } from '../engine/exchanges';
import type { Target } from '../engine/hotspots';
import { SCREEN_WIDTH } from '../engine/layout';
import { addWalkerSprite, updateWalkerSprite } from './walkerSprite';
import { createBubble, BUBBLE_FULL_HEIGHT } from './bubble';
import { sendAway, walkIn, hasLeft } from '../engine/peopleComings';
import { worldFocus } from '../engine/worldFocus';
import type { Bubble } from './bubble';
import { playBark } from '../engine/audio/voiceLines';

const PERSON_HALF_WIDTH = 7;    // how wide a person is as something to talk to
const OFFSCREEN_MARGIN = 20;

type PersonView = { person: Person; sprite: Phaser.GameObjects.Sprite; bubble: Bubble };

export type PeopleView = {
  update(state: GameState, dt: number, screenLeft: number, playerX: number | null, night: boolean, locationId: string): void;
  targets(): Target[];
  destroy(): void;
};

export function createPeopleView(scene: Phaser.Scene, state: GameState, locationId: string, groundY: number): PeopleView {
  // A new place (or a new run) ends whatever exchange was going on in the last one.
  stopExchange();
  let views: PersonView[] = [];

  function addView(person: Person): PersonView {
    return { person, sprite: addWalkerSprite(scene, person.npc.sprite), bubble: createBubble(scene) };
  }

  function removeView(view: PersonView): void {
    view.bubble.destroy();
    view.sprite.destroy();
  }

  // When the phase changes who is here, those who go walk off and newcomers walk in.
  function syncPeople(state: GameState, locationId: string): void {
    const current = peopleAt(state, locationId);
    const currentIds = new Set(current.map(person => person.npc.id));
    const stayingIds = new Set(views.filter(view => !view.person.leaving).map(view => view.person.npc.id));
    const goers = views.filter(view => !view.person.leaving && !currentIds.has(view.person.npc.id));
    const comers = current.filter(person => !stayingIds.has(person.npc.id));
    if (goers.length === 0 && comers.length === 0) return;

    stopExchange();
    for (const view of goers) sendAway(view.person);
    for (const person of comers) {
      walkIn(person);
      views.push(addView(person));
    }
  }

  // Only the people who are staying can be talked to or bark.
  function present(): PersonView[] {
    return views.filter(view => !view.person.leaving);
  }

  views = peopleAt(state, locationId).map(addView);
  setCurrentPeople(views.map(view => view.person));

  return {
    // playerX is null when the player isn't walking here (in the strip, or in a menu).
    update(state, dt, screenLeft, playerX, night, locationId) {
      syncPeople(state, locationId);
      for (const view of views) updatePerson(view.person, dt);
      for (const view of views.filter(view => hasLeft(view.person))) removeView(view);
      views = views.filter(view => !hasLeft(view.person));
      const people = present().map(view => view.person);
      setCurrentPeople(people);
      updateExchanges(people, state, locationId, playerX, dt);
      const spoken = playerX !== null ? updateBarks(people, state, playerX, dt) : null;
      if (spoken && playerX !== null) playBark(spoken.person.npc.id, spoken.bark.id, spoken.bark.say, spoken.person.x - playerX);
      for (const { person, sprite, bubble } of views) {
        const onScreen = person.x > screenLeft - OFFSCREEN_MARGIN && person.x < screenLeft + SCREEN_WIDTH + OFFSCREEN_MARGIN;
        sprite.setVisible(onScreen);
        const pose = { walkPhase: person.walkPhase, running: false, jump: null, facing: person.facing };
        updateWalkerSprite(sprite, pose, person.x - screenLeft, groundY, night);
        // A bubble goes above the name tag when this person is the highlighted one.
        const tagged = worldFocus()?.id === person.npc.id && !person.leaving;
        const bubbleBottom = groundY - sprite.height - (tagged ? BUBBLE_FULL_HEIGHT + 1 : 0);
        if (person.bubble && onScreen) bubble.show(person.bubble.text, person.x - screenLeft, bubbleBottom);
        else bubble.hide();
      }
    },
    targets() {
      return present().map(({ person, sprite }) => ({
        id: person.npc.id, name: person.npc.name, npcId: person.npc.id, dialogue: person.npc.dialogue,
        left: person.x - PERSON_HALF_WIDTH, right: person.x + PERSON_HALF_WIDTH,
        top: groundY - sprite.height, bottom: groundY,
      }));
    },
    destroy() {
      for (const view of views) removeView(view);
      views = [];
      setCurrentPeople([]);
    },
  };
}
