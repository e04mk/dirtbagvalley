// The shapes of the game state, the actions the engine sends in and the events the sim sends
// back (contracts section 1). Everything is plain data: no classes, so it can be copied and saved.

import type { Effect, Phase } from './effects';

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

export type EndCause = 'summit' | 'snow' | 'evicted' | 'clinic';

export type GameState = {
  seed: number;
  rng: number;                        // the RNG's current state; see rng.ts
  player: { name: string; gender: Gender };
  day: number;                        // 1 to totalDays
  phase: Phase;
  stats: Stats;
  items: Record<string, number>;      // item id -> how many you own
  flags: Record<string, boolean>;     // story and world flags set by effects
  location: string;                   // a location id from src/data
  tally: Record<string, number>;      // counters for the end-screen story ("pizza slices eaten")
  collapses: number;                  // times you collapsed from hunger
  fines: number;                      // cents paid in fines, subtracted from the score
  climb: {
    wallId: string | null;            // the goal wall chosen at the bulletin board
    multiplier: number;               // that wall's score multiplier
    pitchesClimbed: number;
    summited: boolean;
  };
  over: EndCause | null;              // set once the run has ended
};

// Everything the engine (or QA) can ask the sim to do.
export type Action =
  | { type: 'wait' }                                       // let one phase pass
  | { type: 'sleep' }                                      // sleep until the next morning
  | { type: 'travel'; to: string }                         // go to another location (costs time)
  | { type: 'effect'; effect: Effect }                     // run an effect from src/data
  | { type: 'chase_result'; success: boolean; quality: number }
  | { type: 'crux_result'; success: boolean; quality: number }
  // Debug actions for window.__dv and tests.
  | { type: 'debug_set_stat'; stat: StatName; value: number }
  | { type: 'debug_give'; item: string; n: number }
  | { type: 'debug_goto'; location: string };

export type ActionType = Action['type'];

// Where the player is and what they are facing, so availableActions can offer the right things.
export type ActionContext = {
  location: string;
  hotspotId?: string;
};

// One entry in a menu the engine can show.
export type ActionOption = {
  action: Action;
  label: string;        // a strings key or plain label; content will supply the final text
  enabled: boolean;
  reason?: string;      // why it is disabled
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
  | { type: 'chase_start'; threat: string; difficulty: number; length: number }
  | { type: 'crux_start'; difficulty: number; length: number }
  | { type: 'dialogue'; id: string }
  | { type: 'rejected'; reason: string }                   // the action was not allowed
  | { type: 'run_over'; cause: EndCause };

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
