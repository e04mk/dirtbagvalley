// Spoken lines: walk-by barks, the one voiced line that opens a dialogue, and the first line of
// an ambient conversation. Ids come from public/assets/voice/manifest.json: '<npc>:<bark>',
// '<dialogue>:<node>' (':m'/':f' added for the player's lines) and '<conversation>:0'.

import { playSample, hasSound, voiceIdForSay } from './samples';
import { logSound } from './audioLog';

// Barks are a touch louder than the demo's sfx, so they carry over ambience.
const VOICE_VOLUME = 1.1;

// The first id that has a file wins; the `say` text is the fallback if ids don't match.
function play(candidates: string[], say: string | undefined, dx: number | null): void {
  let id = candidates.find(candidate => hasSound('voice', candidate)) ?? null;
  if (!id && say) id = voiceIdForSay(say);
  // Only lines with a real file are logged, so tests can tell a voice actually played.
  if (!id) return;
  logSound('voice', id);
  playSample('voice', id, dx, VOICE_VOLUME);
}

// Player lines are recorded twice, once per voice: "<id>:m" and "<id>:f".
function withGender(id: string, gender: 'm' | 'f' | null): string[] {
  return gender ? [`${id}:${gender}`, id] : [id];
}

export function playBark(npcId: string, barkId: string, say: string, dx: number): void {
  play([`${npcId}:${barkId}`], say, dx);
}

// speakerGender is the player's gender when the player says the line, otherwise null.
export function playDialogueLine(dialogueId: string, nodeKey: string, say: string, speakerGender: 'm' | 'f' | null): void {
  play(withGender(`${dialogueId}:${nodeKey}`, speakerGender), say, null);
}

export function playConversationLine(conversationId: string, lineIndex: number, say: string, dx: number): void {
  play([`${conversationId}:${lineIndex}`], say, dx);
}
