// Places: locations, their exits, hotspots and props, the camp strip, and the area itself.

import type { Condition, Effect, EndCause, Phase, LocationId, ItemId, DialogueId, GfxId } from './ids';

// A place you walk around in. Each screen is 320 px wide and never scrolls.
export interface Location {
  id: LocationId;
  name: string;
  screens: number;
  bg: GfxId[];      // one per screen
  bgNight: GfxId[]; // one per screen
  groundY: number;  // world-view pixels from the top (0..176)
  exits: Exit[];
  hotspots: Hotspot[];
  props?: Prop[]; // animated scenery drawn from data
  mapName: string; // label on the Valley map
  mapX: number;    // position on the map drawing (its own layout, not the world view; 320 × 176)
  mapY: number;
  // Run when you arrive in one of these phases, and when a phase passes while you are here
  // (coyotes in El Cap Meadow at dusk and night). Usually a chance of a 'chase_<threat>' event.
  danger?: { phases: Phase[]; effect: Effect };
  // Background loops the engine fades in while you're here (falling water, Northside Drive
  // traffic, the Merced). x is location-wide like Prop.x, louder near it; no x plays everywhere.
  ambience?: { sound: 'falls' | 'cars' | 'river'; x?: number }[];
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
  side: 'left' | 'right' | 'up' | 'down'; // 'down' leads back down a trail (crag spots)
  to: LocationId;
  toScreen?: number;
  x?: number; // 'up' and 'down' exits: location x of the marker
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
  wall?: string;  // sends start_wall {wall} (contracts M3; systems wires this in sim/hotspots.ts)
  simAction?: 'stash' | 'unstash' | 'sleep'; // sends this plain sim action (camp strip)
  opens?: 'pack' | 'forecast' | 'goals'; // the engine opens this screen instead of running anything
}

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
  campsite?: {
    settledFlag: string;
    unsettledNight: Effect;
    nightLimit?: number; // paid nights before the rangers stop renewing you (Camp 4: 7)
  };
  // Extra night effects by where you sleep (state.camp): the boulders are cold, YOSAR gets calls.
  campNights?: Record<LocationId, Effect>;
  // Weather chances per day, and a cap on storms per season.
  weather?: { clearChance: number; coldSnapChance: number; stormChance: number; maxStorms: number };
}

// The camp strip under the world view (TASK 3.3b). Strip-local x (0..320) and y (0..48).
export interface CampStrip {
  id: string;
  hotspots: Hotspot[];
}
