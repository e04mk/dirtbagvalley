// Draws the people in a location (sprite and speech bubble each), moves them, lets them bark,
// and offers them as things to talk to. Used by the Location scene.

import Phaser from 'phaser';
import type { GameState } from '../sim';
import { peopleAt, updatePerson, updateBarks } from '../engine/people';
import type { Person } from '../engine/people';
import { updateExchanges, stopExchange } from '../engine/exchanges';
import type { Target } from '../engine/hotspots';
import { SCREEN_WIDTH } from '../engine/layout';
import { addWalkerSprite, updateWalkerSprite } from './walkerSprite';
import { createBubble } from './bubble';
import type { Bubble } from './bubble';

const PERSON_HALF_WIDTH = 7;    // how wide a person is as something to talk to
const OFFSCREEN_MARGIN = 20;

type PersonView = { person: Person; sprite: Phaser.GameObjects.Sprite; bubble: Bubble };

export type PeopleView = {
  update(state: GameState, dt: number, screenLeft: number, playerX: number | null, night: boolean, locationId: string): void;
  targets(): Target[];
};

export function createPeopleView(scene: Phaser.Scene, state: GameState, locationId: string, groundY: number): PeopleView {
  // A new place (or a new run) ends whatever exchange was going on in the last one.
  stopExchange();
  const views: PersonView[] = peopleAt(state, locationId).map(person => ({
    person, sprite: addWalkerSprite(scene, person.npc.sprite), bubble: createBubble(scene),
  }));

  return {
    // playerX is null when the player isn't walking here (in the strip, or in a menu).
    update(state, dt, screenLeft, playerX, night, locationId) {
      const people = views.map(view => view.person);
      for (const person of people) updatePerson(person, dt);
      updateExchanges(people, state, locationId, playerX, dt);
      if (playerX !== null) updateBarks(people, state, playerX, dt);
      for (const { person, sprite, bubble } of views) {
        const onScreen = person.x > screenLeft - OFFSCREEN_MARGIN && person.x < screenLeft + SCREEN_WIDTH + OFFSCREEN_MARGIN;
        sprite.setVisible(onScreen);
        const pose = { walkPhase: person.walkPhase, running: false, jump: null, facing: person.facing };
        updateWalkerSprite(sprite, pose, person.x - screenLeft, groundY, night);
        if (person.bubble && onScreen) bubble.show(person.bubble.text, person.x - screenLeft, groundY - sprite.height);
        else bubble.hide();
      }
    },
    targets() {
      return views.map(({ person, sprite }) => ({
        id: person.npc.id, name: person.npc.name, npcId: person.npc.id, dialogue: person.npc.dialogue,
        left: person.x - PERSON_HALF_WIDTH, right: person.x + PERSON_HALF_WIDTH,
        top: groundY - sprite.height, bottom: groundY,
      }));
    },
  };
}
