// Talking to people: a tree dialogue when its moment has come, otherwise a random chat from the
// NPC's pool, never the same one twice in a row. The engine runs the dialogue it is told about.

import type { GameState, SimEvent } from './types';
import type { Npc } from '../data/schema';
import { checkCondition } from './effects';
import { findNpc } from './lookup';
import { pick } from './rng';

// True if the NPC stands at the player's location right now. NPCs without places are anywhere.
export function npcIsHere(state: GameState, npc: Npc): boolean {
  if (npc.places === undefined) return true;
  return npc.places.some((place) => place.location === state.location && checkCondition(state, place.when));
}

export function talk(draft: GameState, npcId: string, events: SimEvent[]): void {
  const npc = findNpc(npcId);
  if (npc === undefined || !npcIsHere(draft, npc)) {
    events.push({ type: 'rejected', reason: 'not_here' });
    return;
  }
  events.push({ type: 'dialogue', id: chooseDialogue(draft, npc) });
}

function chooseDialogue(draft: GameState, npc: Npc): string {
  const treeIsDue = npc.dialogueWhen !== undefined && checkCondition(draft, npc.dialogueWhen);
  const pool = npc.chatter ?? [];
  if (treeIsDue || pool.length === 0) return npc.dialogue;
  // Leave out last time's chat, unless it is the only one there is.
  const last = draft.lastChatter[npc.id];
  const fresh = pool.length > 1 ? pool.filter((id) => id !== last) : pool;
  const chosen = pick(draft, fresh);
  draft.lastChatter[npc.id] = chosen;
  return chosen;
}
