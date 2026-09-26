// Walks src/data and lists every voiced line the game needs (TASK 3.13): NPC barks, the one
// voiced exclamation that opens some DialogueNodes (`say`), and the first line of each ambient
// Conversation (also its one voiced exclamation — the rest stays text-only, TASK 3.13). synthesize.ts
// turns each of these into a WAV; manifest.ts writes the lookup table engine reads at runtime.

import { npcs, dialogues, conversations, voices, playerVoiceId } from '../../src/data';
import type { Voice } from '../../src/data';

export interface VoiceLine {
  id: string;    // manifest lookup key: '<npc>:<bark>', '<dialogue>:<node>[:<gender>]' or '<conversation>:0'
  file: string;  // output filename under public/assets/voice/
  voice: Voice;
  say: string;
  kind: 'bark' | 'dialogue' | 'conversation';
  npc?: string;
  dialogue?: string;
  node?: string;
  conversation?: string;
  gender?: 'm' | 'f'; // only for the player's own dialogue lines
}

function voiceById(id: string): Voice {
  const found = voices.find((v) => v.id === id);
  if (!found) throw new Error(`No Voice entry for id '${id}' (check src/data/voices.ts)`);
  return found;
}

export function collectLines(): VoiceLine[] {
  const lines: VoiceLine[] = [];

  for (const npc of npcs) {
    const voice = voiceById(npc.voice);
    for (const bark of npc.barks) {
      lines.push({
        id: `${npc.id}:${bark.id}`,
        file: `${npc.id}_${bark.id}.wav`,
        voice,
        say: bark.say,
        kind: 'bark',
        npc: npc.id,
      });
    }
  }

  for (const dialogue of dialogues) {
    for (const [node, def] of Object.entries(dialogue.nodes)) {
      if (!def.say) continue;
      if (def.speaker === 'player') {
        for (const gender of ['m', 'f'] as const) {
          lines.push({
            id: `${dialogue.id}:${node}:${gender}`,
            file: `player_${gender}_${dialogue.id}_${node}.wav`,
            voice: voiceById(playerVoiceId(gender)),
            say: def.say,
            kind: 'dialogue',
            dialogue: dialogue.id,
            node,
            gender,
          });
        }
      } else {
        lines.push({
          id: `${dialogue.id}:${node}`,
          file: `${def.speaker}_${dialogue.id}_${node}.wav`,
          voice: voiceById(def.speaker),
          say: def.say,
          kind: 'dialogue',
          npc: def.speaker,
          dialogue: dialogue.id,
          node,
        });
      }
    }
  }

  for (const conv of conversations) {
    const opener = conv.lines[0];
    const speaker = opener.by === 'a' ? conv.a : conv.b;
    lines.push({
      id: `${conv.id}:0`,
      file: `${speaker}_${conv.id}_0.wav`,
      voice: voiceById(speaker),
      say: opener.say,
      kind: 'conversation',
      npc: speaker,
      conversation: conv.id,
    });
  }

  return lines;
}
