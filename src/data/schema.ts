// The shapes of all game data in src/data (contracts section 2 and 7).
// Systems and engine read these types; content fills them in.

import type { Condition, Effect, Phase } from '../sim/effects';

export type { Condition, Effect, Phase };

// Ids are plain snake_case strings. The aliases only say what kind of id is expected.
export type LocationId = string;
export type ItemId = string;
export type NpcId = string;
export type DialogueId = string;
export type VoiceId = string;
export type GfxId = string; // e.g. 'bg_camp4_0', 'npc_lasse', 'icon_top_ramen'
export type SfxId = string;

// A place you walk around in. Each screen is 320 px wide and never scrolls.
export interface Location {
  id: LocationId;
  name: string;
  screens: number;
  bg: GfxId[];      // one per screen
  bgNight: GfxId[]; // one per screen
  groundY: number;  // world-view pixels from the top (0..168)
  exits: Exit[];
  hotspots: Hotspot[];
}

export interface Exit {
  side: 'left' | 'right' | 'up';
  to: LocationId;
  toScreen?: number;
  x?: number; // 'up' exits only: location x of the ▲ marker
}

// Something you can stand in front of and press E on.
// x is location-wide (0 .. screens × 320); x, y is the top-left corner of the box.
export interface Hotspot {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  actions: HotspotAction[];
  when?: Condition;
}

export interface HotspotAction {
  verb: 'look' | 'take' | 'use' | 'talk' | 'give' | 'buy' | 'climb' | 'dive' | 'sleep' | string;
  label: string;
  effect?: Effect;
  dialogue?: DialogueId;
  cost?: { phase?: number; money?: number }; // money in cents
  when?: Condition;
}

export interface Item {
  id: ItemId;
  name: string;
  kind: 'food' | 'water' | 'gear' | 'booze' | 'junk' | 'container';
  value: number;     // cents: what it is worth when traded or sold back
  icon: GfxId;
  weight: number;    // pounds (it is 1994 America)
  calories?: number;
  warmth?: number;
  gallons?: number;
}

// A short walk-by outburst. `text` is shown in a bubble, `say` is fed to Piper.
export interface Bark {
  id: string;
  text: string; // ≤ 30 characters, light accent spelling
  say: string;  // heavy accent spelling for the speaker's native-language voice
  when?: Condition;
}

// PROPOSED (not yet in the contract): where an NPC stands, so the engine can place them.
export interface NpcPlace {
  location: LocationId;
  x: number; // location-wide foot position
  when?: Condition;
}

// PROPOSED shape: the contract names PartnerDef but does not define it yet.
export interface PartnerDef {
  unlock: Condition;
  demand: string; // what they want from you, in plain words
  quirk: string;  // how they change a climb, in plain words
}

export interface Npc {
  id: NpcId;
  name: string;
  sprite: GfxId;
  origin: string;
  voice: VoiceId;
  barks: Bark[];
  dialogue: DialogueId;
  places?: NpcPlace[]; // PROPOSED
  partner?: PartnerDef;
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
}

export interface DialogueNode {
  speaker: string; // 'player' or an NpcId
  text: string;
  say?: string;    // PROPOSED: the one voiced exclamation that opens a conversation
  choices?: DialogueChoice[];
}

// Every dialogue starts at the node called 'start'. Without choices a node ends the talk.
export interface Dialogue {
  id: DialogueId;
  nodes: Record<string, DialogueNode>;
}

// PROPOSED shape: one line on a wall or crag requirement checklist.
export interface Requirement {
  label: string;
  item?: ItemId;
  count?: number;
  partner?: boolean;
}

export interface Crag {
  id: string;
  name: string;
  grade: string;
  needs: Requirement[];
  skillCap: number;
  bootyChance: number; // 0..1
  phaseCost: number;
}

export interface Pitch {
  n: number;
  grade: string;
  crux: boolean;
  difficulty: number;
  ledge: 'none' | 'small' | 'bivy';
  note?: string;
}

export interface Wall {
  id: string;
  name: string;
  grade: string;
  days: number;
  minSkill: number;
  needs: Requirement[];
  multiplier: number;
  pitches: Pitch[];
}

export interface Store {
  id: string;
  locationId: LocationId;
  stock: { itemId: ItemId; price: number }[]; // cents
  hours: Phase[];
}

export type Strings = Record<string, string>;
