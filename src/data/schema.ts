// The shapes of all game data in src/data (contracts section 2 and 7).
// Systems and engine read these types; content fills them in.

import type { Condition, Effect, Phase } from '../sim/effects';
import type { EndCause } from '../sim/types';

export type { Condition, Effect, Phase, EndCause };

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
  props?: Prop[]; // animated scenery drawn from data
  mapName: string; // label on the Valley map
  mapX: number;    // position on the map drawing (world-view pixels, 320 × 168)
  mapY: number;
}

// An animated piece of scenery, like a campfire. x, y is the sprite's top-left corner.
export interface Prop {
  gfx: GfxId;
  x: number;    // location-wide
  y: number;
  anim?: string;
  when?: Condition; // only drawn while this holds (the intro raven moves by flags)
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
  store?: string; // opens this store: verb 'buy' lists stock, other verbs sell what it buys
  crag?: string;  // sends climb_crag (time from Crag.phaseCost); `effect` adds a bonus on top
  simAction?: 'stash' | 'unstash' | 'sleep'; // sends this plain sim action (camp strip)
  opens?: 'pack'; // the engine opens this screen instead of running anything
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
  leftover?: ItemId; // what using it leaves you with (a beer leaves an empty can)
}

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
  places?: NpcPlace[];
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
  say?: string;    // the one voiced exclamation that opens a conversation
  choices?: DialogueChoice[];
}

// Every dialogue starts at the node called 'start'. Without choices a node ends the talk.
export interface Dialogue {
  id: DialogueId;
  nodes: Record<string, DialogueNode>;
}

// One line on a wall or crag requirement checklist.
export interface Requirement {
  label: string;
  item?: ItemId;
  count?: number;
  partner?: boolean;
}

export interface Crag {
  id: string;
  name: string;
  locationId: LocationId; // where you stand to climb it
  grade: string;
  needs: Requirement[];
  skillCap: number;
  bootyChance: number; // 0..1
  booty?: ItemId[];    // what a booty roll can find, one picked at random
  phaseCost: number;
  hours?: Phase[];     // when you can climb it (crags are daylight only)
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
  name: string;
  stock: { itemId: ItemId; price: number }[]; // cents
  buys?: { itemId: ItemId; price: number }[]; // what the store takes back, cents each
  hours: Phase[];
}

// Something that chases you. The engine runs the chase; the sim applies the outcome.
export interface Threat {
  id: string;           // the chase event is 'chase_<id>'
  animal?: string;      // Animal id whose sprite and call the chase uses
  difficulty: number;   // 0..1
  length: number;       // pixels of running
  startText: string;    // shown when the chase starts
  escapeText: string;
  caughtText: string;
  escapeEffect?: Effect;
  caughtEffect?: Effect;
  caughtLosesFood?: boolean; // the bear takes all the food you carry
}

// How a run ends: a newspaper clipping or a postcard home. Text is looked up in strings.
export interface Ending {
  id: string;
  cause: EndCause;
  style: 'clipping' | 'postcard';
  paper?: string;      // masthead for clippings
  headlineId: string;  // strings key
  textId: string;      // strings key
  captionId?: string;  // clipping photo caption, strings key
  addressId?: string;  // postcard address, strings key
}

export type Strings = Record<string, string>;

// One climbing area and its season (TASK 11.1). The sim reads the start and the deadline here.
export interface Area {
  id: string;
  name: string;
  startLocation: LocationId;
  campLocation: LocationId;
  startDate: string;   // ISO date of day 1
  seasonDays: number;
  seasonEnd: { cause: EndCause; textId: string }; // textId is a strings key
  startMoney: number;  // cents
  currency: { symbol: string; format: string };   // format is a strings key
  startKit: ItemId[];
  introDialogue?: DialogueId; // shown when a new run starts
  // The camping rule: a night at camp without settledFlag set runs unsettledNight (squatting).
  // The flag means "tonight is settled", by paying or by squatting on purpose.
  campsite?: { settledFlag: string; unsettledNight: Effect };
}

// The camp strip under the world view (TASK 3.3b). Strip-local x (0..320) and y (0..56).
export interface CampStrip {
  id: string;
  hotspots: Hotspot[];
}
