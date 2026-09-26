// The people standing around a location: where they are, their idle shuffling (the same walk
// cycle as the player) and their walk-by barks with cooldowns (TASK.md 3.13). Presentation only.

import { npcs } from '../data';
import type { Npc, Bark } from '../data';
import type { GameState } from '../sim';
import { checkCondition } from '../sim';
import { viewRandom, viewRandomBetween } from './viewRandom';
import { SCREEN_WIDTH } from './layout';
import { WALK_SPEED } from './climber';

const NPC_WALK_SPEED = 16;          // px per second: a shuffle, slower than the player
const ROAM_DISTANCE = 20;           // how far from home someone shuffles
const BARK_RANGE = 35;              // TASK 3.13: "within about 35 px"
const BARK_COOLDOWN: [number, number] = [8, 14];
const GLOBAL_BARK_GAP = 3;          // seconds of quiet between any two barks
const BUBBLE_SECONDS = 2.4;

export type Person = {
  npc: Npc;
  x: number;
  home: number;
  homeFacing: 1 | -1;
  facing: 1 | -1;
  walkTarget: number | null;
  walkPhase: number;
  waitSeconds: number;             // until the next shuffle
  barkCooldown: number;
  lastBarkId: string | null;
  bubble: { text: string; secondsLeft: number } | null;
  talking: boolean;                // stands still while in a conversation
  chatting: boolean;               // in an ambient exchange with someone nearby
  leaving: boolean;                // walking off the screen edge for the night (see peopleComings.ts)
  arriving: boolean;               // walking in from the screen edge to their spot
};

let secondsSinceAnyBark = GLOBAL_BARK_GAP;
// The person you're in a conversation with stands still and doesn't bark.
let conversationWith: string | null = null;

export function setConversationWith(npcId: string | null): void {
  conversationWith = npcId;
}

// Barks and ambient exchanges share one rule: nobody talks over anybody else.
export function quietLongEnough(): boolean {
  return secondsSinceAnyBark >= GLOBAL_BARK_GAP;
}

export function noteSomeoneSpoke(): void {
  secondsSinceAnyBark = 0;
}

export function showBubble(person: Person, text: string, seconds = BUBBLE_SECONDS): void {
  person.bubble = { text, secondsLeft: seconds };
}

// The people in the location on screen now, for the debug hook and forced exchanges.
let peopleHere: Person[] = [];

export function currentPeople(): Person[] {
  return peopleHere;
}

export function setCurrentPeople(people: Person[]): void {
  peopleHere = people;
}

export function peopleAt(state: GameState, locationId: string): Person[] {
  const people: Person[] = [];
  for (const npc of npcs) {
    const place = (npc.places ?? []).find(candidate => candidate.location === locationId && checkCondition(state, candidate.when));
    if (!place) continue;
    // Face towards the middle of their screen, so people look into the scene.
    const middle = Math.floor(place.x / SCREEN_WIDTH) * SCREEN_WIDTH + SCREEN_WIDTH / 2;
    const facing = place.x < middle ? 1 : -1;
    people.push({
      npc, x: place.x, home: place.x, homeFacing: facing, facing, walkTarget: null, walkPhase: 0,
      waitSeconds: viewRandomBetween(2, 6), barkCooldown: viewRandomBetween(1, 4), lastBarkId: null,
      bubble: null, talking: false, chatting: false, leaving: false, arriving: false,
    });
  }
  return people;
}

// Idle shuffling: wait a few seconds, maybe step a little way from home, turn back, repeat.
export function updatePerson(person: Person, dt: number): void {
  if (person.bubble) {
    person.bubble.secondsLeft -= dt;
    if (person.bubble.secondsLeft <= 0) person.bubble = null;
  }
  // Someone on their way out doesn't stop to chat.
  person.talking = !person.leaving && (person.npc.id === conversationWith || person.chatting);
  if (person.talking) {
    person.walkTarget = null;
    person.walkPhase = 0;
    return;
  }
  if (person.walkTarget !== null) {
    const distance = person.walkTarget - person.x;
    // Coming and going is a proper walk; milling about is a shuffle.
    const speed = person.leaving || person.arriving ? WALK_SPEED : NPC_WALK_SPEED;
    const step = Math.sign(distance) * Math.min(Math.abs(distance), speed * dt);
    person.x += step;
    person.walkPhase += dt * 8;
    person.facing = distance < 0 ? -1 : 1;
    if (Math.abs(distance) < 0.5) {
      person.x = person.walkTarget;
      person.walkTarget = null;
      person.walkPhase = 0;
      person.arriving = false;
      if (person.leaving) return;   // gone; the view removes them
      person.facing = person.homeFacing;
      person.waitSeconds = viewRandomBetween(4, 12);
    }
    return;
  }
  if (person.leaving) return;  // already at the edge, waiting to be removed
  if (person.bubble) return;   // people don't wander off mid-sentence
  person.waitSeconds -= dt;
  if (person.waitSeconds > 0) return;
  if (viewRandom() < 0.7) {
    // Rangers patrol further than tourists shuffle (Npc.roam).
    const roam = person.npc.roam ?? ROAM_DISTANCE;
    person.walkTarget = Math.round(person.home + viewRandomBetween(-roam, roam));
  } else {
    person.waitSeconds = viewRandomBetween(3, 9);
  }
}

// Somebody near the player may shout a line. Returns the person and bark, for sound later.
export function updateBarks(people: Person[], state: GameState, playerX: number, dt: number): { person: Person; bark: Bark } | null {
  secondsSinceAnyBark += dt;
  let spoken: { person: Person; bark: Bark } | null = null;
  for (const person of people) {
    person.barkCooldown -= dt;
    if (spoken || person.talking || person.bubble || person.barkCooldown > 0) continue;
    if (secondsSinceAnyBark < GLOBAL_BARK_GAP) continue;
    if (Math.abs(person.x - playerX) > BARK_RANGE) continue;
    // Never the same line twice in a row.
    const choices = person.npc.barks.filter(bark => bark.id !== person.lastBarkId && checkCondition(state, bark.when));
    if (choices.length === 0) continue;
    const bark = choices[Math.floor(viewRandom() * choices.length)];
    person.lastBarkId = bark.id;
    person.bubble = { text: bark.text, secondsLeft: BUBBLE_SECONDS };
    person.barkCooldown = viewRandomBetween(BARK_COOLDOWN[0], BARK_COOLDOWN[1]);
    secondsSinceAnyBark = 0;
    spoken = { person, bark };
  }
  return spoken;
}
