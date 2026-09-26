// Ambient exchanges (contracts 15): when you stand near two people who have a Conversation,
// they talk to each other in alternating speech bubbles. Same quiet rules as barks, and each
// exchange plays at most once a day.

import { conversations } from '../data';
import type { Conversation } from '../data';
import type { GameState } from '../sim';
import { checkCondition } from '../sim';
import type { Person } from './people';
import { quietLongEnough, noteSomeoneSpoke, showBubble } from './people';
import { viewRandom } from './viewRandom';
import { playConversationLine } from './audio/voiceLines';

const HEAR_RANGE = 60;          // you must stand this close to one of them
const TOGETHER_RANGE = 90;      // and they must stand this close to each other
const SECONDS_PER_LINE = 2.6;

// Where the player last stood, so each line is heard from the speaker's side.
let listenerX = 0;

type Playing = { conversation: Conversation; a: Person; b: Person; line: number; secondsLeft: number };

let playing: Playing | null = null;
// Conversation id -> the day it was last played.
const playedOnDay = new Map<string, number>();

export function stopExchange(): void {
  if (playing) {
    playing.a.chatting = false;
    playing.b.chatting = false;
  }
  playing = null;
}

export function currentExchangeId(): string | null {
  return playing ? playing.conversation.id : null;
}

// For tests: start an exchange now if both people are here, whatever the distances.
export function forceExchange(id: string, people: Person[], day: number): boolean {
  const conversation = conversations.find(candidate => candidate.id === id);
  const a = people.find(person => person.npc.id === conversation?.a);
  const b = people.find(person => person.npc.id === conversation?.b);
  if (!conversation || !a || !b) return false;
  stopExchange();
  start(conversation, a, b, day);
  return true;
}

export function forgetPlayedExchanges(): void {
  playedOnDay.clear();
  stopExchange();
}

export function updateExchanges(people: Person[], state: GameState, locationId: string, playerX: number | null, dt: number): void {
  if (playerX !== null) listenerX = playerX;
  if (playing) {
    advance(playing, dt);
    return;
  }
  if (playerX === null || !quietLongEnough()) return;
  const candidates = conversations.filter(conversation =>
    conversation.locationId === locationId &&
    playedOnDay.get(conversation.id) !== state.day &&
    checkCondition(state, conversation.when));
  const ready = candidates
    .map(conversation => ({ conversation, pair: pairFor(conversation, people, playerX) }))
    .filter(entry => entry.pair !== null);
  if (ready.length === 0) return;
  const chosen = ready[Math.floor(viewRandom() * ready.length)];
  const [a, b] = chosen.pair!;
  start(chosen.conversation, a, b, state.day);
}

function start(conversation: Conversation, a: Person, b: Person, day: number): void {
  playedOnDay.set(conversation.id, day);
  playing = { conversation, a, b, line: -1, secondsLeft: 0 };
  a.chatting = true;
  b.chatting = true;
  advance(playing, 0);
}

function pairFor(conversation: Conversation, people: Person[], playerX: number): [Person, Person] | null {
  const a = people.find(person => person.npc.id === conversation.a);
  const b = people.find(person => person.npc.id === conversation.b);
  if (!a || !b || a.talking || b.talking) return null;
  const nearPlayer = Math.min(Math.abs(a.x - playerX), Math.abs(b.x - playerX)) <= HEAR_RANGE;
  const together = Math.abs(a.x - b.x) <= TOGETHER_RANGE;
  return nearPlayer && together ? [a, b] : null;
}

// Moves on to the next line when the current one has been up long enough.
function advance(current: Playing, dt: number): void {
  current.secondsLeft -= dt;
  if (current.secondsLeft > 0) return;
  current.line++;
  const line = current.conversation.lines[current.line];
  if (!line) {
    stopExchange();
    return;
  }
  const speaker = line.by === 'a' ? current.a : current.b;
  const listener = line.by === 'a' ? current.b : current.a;
  // Speakers face each other while they talk.
  speaker.facing = listener.x >= speaker.x ? 1 : -1;
  listener.facing = speaker.x >= listener.x ? 1 : -1;
  showBubble(speaker, line.text, SECONDS_PER_LINE);
  playConversationLine(current.conversation.id, current.line, line.say, speaker.x - listenerX);
  listener.bubble = null;
  current.secondsLeft = SECONDS_PER_LINE;
  noteSomeoneSpoke();
}
