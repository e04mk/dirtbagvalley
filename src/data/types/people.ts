// People and speech: NPCs, barks, voices, animals, dialogues and ambient conversations.

import type { Condition, Effect, LocationId, ItemId, NpcId, DialogueId, VoiceId, GfxId, SfxId } from './ids';

// A crag id (src/data/crags.ts), plain snake_case like the other ids in this file.
type CragId = string;

// A short walk-by outburst. `text` is shown in a bubble, `say` is fed to Piper.
export interface Bark {
  id: string;
  text: string; // ≤ 30 characters, light accent spelling
  say: string;  // heavy accent spelling for the speaker's native-language voice
  when?: Condition;
}

// Where an NPC stands, so the engine can place them.
export interface NpcPlace {
  location: LocationId;
  x: number; // location-wide foot position
  when?: Condition;
}

// What a partner wants before they will climb with you, and how they climb.
export interface PartnerDef {
  unlock: Condition;
  demand: Effect;      // applied when you hire them for the day (Nigel: take a beer)
  demandText: string;  // the same demand in plain words, for the menu
  quirk: string;       // how they change a climb, in plain words
  bringsRack?: boolean; // their rack counts for rack requirements that day
  // Big walls (contracts M3): a 'top' tier partner is needed for the hardest walls.
  tier: 'normal' | 'top';
  wallBonus: number;      // added straight into the normal-pitch success chance
  wallCovers?: ItemId[];  // their gear covers these requirement lines on a wall
  wallDaysSaved?: number; // a faster partner needs fewer days of supplies
}

// Something an NPC will lend you. It must come back within `days`, or karma crashes.
export interface Loan {
  item: ItemId;
  minKarma: number;
  days: number;
}

export interface Npc {
  id: NpcId;
  name: string;
  sprite: GfxId;
  origin: string;
  voice: VoiceId;
  barks: Bark[];
  dialogue: DialogueId;
  dialogueWhen?: Condition; // while this holds, talking runs `dialogue` instead of chatter
  chatter?: DialogueId[]; // short random conversations when you talk (contracts 15)
  places?: NpcPlace[];
  partner?: PartnerDef;
  lends?: Loan[];
  roam?: number; // how far they pace from their place, in px (rangers patrol; default 20)
}

export interface Voice {
  id: VoiceId;
  piper: string;       // Piper model, e.g. 'sv_SE-nst-medium'
  lengthScale: number; // above 1 is slower
  pitch: number;       // ffmpeg pitch factor after synthesis
}

export interface Animal {
  id: string;
  sprite: GfxId;
  call: SfxId;
  hearRange: number;
  cooldown: [number, number]; // seconds, min and max
}

export interface DialogueChoice {
  text: string;
  next: string; // node key, or 'end'
  when?: Condition;
  effect?: Effect;
  // A sim action with the speaking NPC (contracts 16): hire them, borrow or return an item, or
  // climb a crag (the real climb, same as the crag's own hotspot; a failure just moves on to
  // `next` with no climb, rather than blocking the talk).
  sim?:
    | { type: 'hire_partner' }
    | { type: 'borrow'; item: ItemId }
    | { type: 'return_item'; item: ItemId }
    | { type: 'climb_crag'; crag: CragId };
}

export interface DialogueNode {
  speaker: string; // 'player' or an NpcId
  text: string;
  say?: string;    // the one voiced exclamation that opens a conversation
  choices?: DialogueChoice[];
}

// Every dialogue starts at the node called 'start'. Without choices a node ends the talk.
export interface Dialogue {
  id: DialogueId;
  nodes: Record<string, DialogueNode>;
}

// Two NPCs talking to each other when you stand near them (contracts 15). Lines alternate
// as speech bubbles; `text` is shown (≤ 30 chars), `say` is spoken with the speaker's voice.
export interface Conversation {
  id: string;
  locationId: LocationId;
  a: NpcId;
  b: NpcId;
  lines: { by: 'a' | 'b'; text: string; say: string }[];
  when?: Condition;
}
