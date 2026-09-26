// The shapes of the game state, the actions the engine sends in and the events the sim sends
// back (contracts section 1). Everything is plain data: no classes, so it can be copied and saved.

import type { Effect, Phase } from './effects';
import type { TuningOverrides } from './tuning';

export type Gender = 'm' | 'f';

export type Stats = {
  money: number;      // cents, 0+
  skill: number;      // 0-100
  hunger: number;     // 0-100, 100 means you collapse
  warmth: number;     // 0-100, 0 means the clinic
  hangover: number;   // 0-3
  heat: number;       // ranger heat 0-100, 100 means evicted
  dirtbag: number;    // score points, 0+
  karma: number;      // score points, 0+
};

export type StatName = keyof Stats;

// 'season_end' is the area's end of season (in Yosemite: the first snow).
export type EndCause = 'summit' | 'season_end' | 'evicted' | 'clinic';

export type ThreatId = 'bear' | 'ranger' | 'coyote';

// Animals that raid food left out in camp.
export type RaiderId = 'chipmunk' | 'raven' | 'bear';

export type Weather = 'clear' | 'cold_snap' | 'storm';

// Gear borrowed from an NPC, to be given back by the end of `dueDay`.
export type Loan = { npc: string; item: string; dueDay: number };

// What the engine needs to run a chase scene. The numbers come from src/data/threats.ts.
export type ChaseParams = {
  threat: ThreatId;
  difficulty: number;   // 0 (easy) to 1 (hard)
  length: number;       // pixels of running to escape
};

export type GameState = {
  seed: number;
  rng: number;                        // the RNG's current state; see rng.ts
  player: { name: string; gender: Gender };
  day: number;                        // 1 to totalDays
  phase: Phase;
  stats: Stats;
  items: Record<string, number>;      // item id -> how many you carry (food here is "left out" in camp)
  bearBox: Record<string, number>;    // food locked in the camp bear box, safe from raids
  packed: Record<string, number>;     // snacks in your backpack: safe from raids, eaten anywhere (eat_carried)
  flags: Record<string, boolean>;     // story and world flags set by effects
  location: string;                   // a location id from src/data
  introDialogue: string | null;       // the area's opening dialogue; engine shows it when the run starts
  camp: string;                       // where you sleep and stash things (the camp strip shows it)
  tally: Record<string, number>;      // counters for the end-screen story ("pizza slices eaten")
  lastChatter: Record<string, string>; // npc id -> the chatter dialogue they used last time
  collapses: number;                  // times you collapsed from hunger
  fines: number;                      // cents paid in fines, subtracted from the score
  climb: {
    goalRouteId: string | null;       // the goal wall chosen at the bulletin board
    multiplier: number;               // that wall's score multiplier
    pitchesClimbed: number;           // every pitch on every attempt
    summited: boolean;
    attemptsUsed: number;             // walls started (at most maxWallAttempts)
  };
  wall: WallClimb | null;             // the wall you are on right now, or null on the ground
  chase: ChaseParams | null;          // the chase waiting for its chase_result
  paidNights: number;                 // nights paid at the area's campsite (it has a limit)
  partnerToday: string | null;        // npc id of today's climbing partner, cleared at dawn
  loans: Loan[];                      // borrowed gear you still have to give back
  lendersBurned: string[];            // npcs who won't lend again after an overdue loan
  storeSold: Record<string, Record<string, number>>; // store -> item -> sold since the last restock
  weather: { today: Weather; tomorrow: Weather };
  stormsSoFar: number;                // storms rolled this season (the area caps them)
  over: EndCause | null;              // set once the run has ended
  tuning: TuningOverrides;            // balance numbers changed for this run only (see tuning.ts)
};

// What the engine needs to run a crux mini-game. The numbers come from the pitch in src/data/walls.ts.
export type CruxParams = {
  wall: string;
  pitch: number;          // index into the wall's pitches
  moves: number;          // arrow-key moves to get through
  pumpRate: number;       // how fast the pump meter fills
  gearSpacing: number;    // moves between good gear placements
};

// Being on a big wall. `pitch` is the index of the next pitch to climb (0 = at the base).
export type WallClimb = {
  wallId: string;
  pitch: number;
  wallDay: number;                    // 1 on the day you start, +1 per bivy
  partner: string | null;             // npc id; the partner stays for the whole wall
  pendingCrux: CruxParams | null;     // a crux waiting for its crux_result
  placementsLastCrux: number;
  phaseUsed: number;                  // part of the current phase already spent on pitches (0-1)
};

// Everything the engine (or QA) can ask the sim to do.
export type Action =
  | { type: 'wait' }                                       // let one phase pass
  | { type: 'sleep' }                                      // sleep until the next morning
  | { type: 'travel'; to: string }                         // go by the map (costs time)
  | { type: 'walk'; to: string }                           // walk off a screen edge (free)
  | { type: 'effect'; effect: Effect; cost?: ActionCost }  // run a hotspot action from src/data
  | { type: 'use_item'; item: string }                     // eat, drink or use from the pack
  | { type: 'buy'; store: string; item: string }
  | { type: 'sell'; store: string; item: string; n: number }
  // effect: a bonus on top of the send. inDark: climb outside the crag's hours without a
  // headlamp, risking a night stuck on the rock. npc: this came from that npc's dialogue (Dee's
  // "watch me toprope this thing" and the like), so a failure fails quietly instead of rejecting.
  | { type: 'climb_crag'; crag: string; effect?: Effect; inDark?: boolean; npc?: string }
  | { type: 'talk'; npc: string }                         // chat with someone standing here
  | { type: 'hire_partner'; npc: string }                 // climb with them today
  | { type: 'borrow'; npc: string; item: string }
  | { type: 'return_item'; npc: string; item: string }
  | { type: 'stash'; item?: string }                       // into the bear box; no item = all food
  | { type: 'unstash'; item?: string }                     // out of the bear box; no item = all
  | { type: 'pack_snack'; item: string }                   // one snack into the backpack (at camp)
  | { type: 'unpack_snack'; item: string }                 // one snack back out (at camp)
  | { type: 'eat_carried'; item: string }                  // eat a packed snack, anywhere, no time
  // droppedFood: food items dropped with F during the chase (0 if none)
  | { type: 'chase_result'; success: boolean; quality: number; droppedFood?: number }
  // Walls (M3). placements: gear placed during the crux mini-game.
  | { type: 'set_goal'; wall: string }
  | { type: 'start_wall'; wall: string }
  | { type: 'climb_pitch' }
  | { type: 'crux_result'; success: boolean; quality: number; placements: number }
  | { type: 'bivy' }
  | { type: 'bail' }
  // Debug actions for window.__dv and tests.
  | { type: 'debug_set_stat'; stat: StatName; value: number }
  | { type: 'debug_give'; item: string; n: number }
  | { type: 'debug_goto'; location: string };

export type ActionType = Action['type'];

// What a hotspot action costs up front (HotspotAction.cost in src/data). Money is in cents.
export type ActionCost = { phase?: number; money?: number };

// Where the player is and what they are facing, so availableActions can offer the right things.
export type ActionContext = {
  location: string;
  hotspotId?: string;
  npcId?: string;       // the NPC the player is facing, for the talk option
};

// One entry in a menu the engine can show.
export type ActionOption = {
  action: Action;
  label: string;        // the hotspot action's label, an item name, or a strings key
  verb?: string;        // the hotspot verb ('buy', 'climb', ...), for the menu icon or grouping
  enabled: boolean;
  reason?: string;      // why it is disabled
  dialogue?: string;    // a dialogue the engine opens when this option is picked
  opens?: 'pack' | 'forecast' | 'goals'; // a screen the engine opens (its `action` is then a no-op)
  risky?: boolean;      // the engine shows a warning (climbing in the dark without a headlamp)
};

// What happened, for the engine to show and play.
export type SimEvent =
  | { type: 'phase_advanced'; day: number; phase: Phase }
  | { type: 'day_started'; day: number }
  | { type: 'stat_changed'; stat: StatName; from: number; to: number }
  | { type: 'item_gained'; item: string; n: number }
  | { type: 'item_lost'; item: string; n: number }
  | { type: 'flag_set'; flag: string }
  | { type: 'flag_cleared'; flag: string }
  | { type: 'named'; name: string }                        // Effect.event
  | { type: 'moved'; to: string }
  | { type: 'night_cold'; warmthLost: number }
  | { type: 'collapsed' }
  | { type: 'stashed'; item: string; n: number }
  | { type: 'unstashed'; item: string; n: number }
  | { type: 'packed'; item: string; n: number }
  | { type: 'unpacked'; item: string; n: number }
  // Something lying around (loot in src/data): an item, some money (cents), or both.
  | { type: 'found'; item?: string; money?: number; textId: string }
  | { type: 'raid'; by: RaiderId; item: string; n: number; at: 'camp' | 'crag' }
  | { type: 'weather'; today: Weather; tomorrow: Weather }  // at dawn
  | { type: 'partner_hired'; npc: string }
  | { type: 'loan_started'; npc: string; item: string; dueDay: number }
  | { type: 'loan_returned'; npc: string; item: string }
  | { type: 'loan_overdue'; npc: string; item: string }
  | { type: 'camp_changed'; camp: string }
  | ({ type: 'chase_start' } & ChaseParams)
  | { type: 'chase_over'; threat: ThreatId; success: boolean; distracted: boolean }
  | { type: 'climbed'; crag: string; skillGained: number }
  | { type: 'benighted'; crag: string; warmthLost: number }   // stuck on the rock until morning
  | ({ type: 'crux_start' } & CruxParams)
  | { type: 'crux_over'; success: boolean; bigFall: boolean }
  | { type: 'wall_started'; wall: string }
  | { type: 'pitch_done'; wall: string; pitch: number; success: boolean; lost?: string }
  | { type: 'bivy'; warmthLost: number; ate: { food: number; water: number }; missing: { food: number; water: number } }
  | { type: 'bailed'; wall: string; pitch: number }
  | { type: 'dialogue'; id: string }
  | { type: 'rejected'; reason: string }                   // the action was not allowed
  | { type: 'run_over'; cause: EndCause };

// Something to find (src/data/loot.ts). Exactly one trigger in `where`: `crag` after a send
// there, `onTravel` on map travel (only to `location` if given), or `location` alone when you
// arrive there by any means. Each entry is rolled at most once per day, so walking back and
// forth doesn't farm it.
export type LootEntry = {
  id: string;
  where: { crag?: string; onTravel?: boolean; location?: string };
  chance: number;       // 0-1 per roll (scaled by tuning lootChanceFactor)
  item?: string;
  money?: number;       // cents
  textId: string;       // strings key for the "you found..." line
  once?: boolean;       // can only be found once per run
};

export type ScoreBreakdown = {
  dirtbag: number;
  karma: number;
  climbing: number;
  total: number;                      // dirtbag + karma + climbing
  climbingParts: {
    skill: number;
    pitches: number;
    summit: number;
    daysLeft: number;
    fines: number;                    // a negative number
  };
  story: { id: string; count: number }[];  // tally lines for the end screen, biggest first
};
