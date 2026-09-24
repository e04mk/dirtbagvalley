// Every number that balances the game, in one place, so QA and the lead can tune without
// touching the rules. Facts about the area (season length, start money, start kit) live in
// src/data/area.ts instead. Money is in cents (350 = $3.50).
//
// The rules read these numbers through tune(state), so the balance bot can try other values in
// one run (newRun(seed, { hungerPerPhase: 8 })) without changing this file.

// --- Fixed rules (not tunable per run) ---
export const phasesPerDay = 4;           // morning, afternoon, evening, night
export const dailyFlagPrefix = 'today_'; // flags with this prefix are cleared at dawn

// A missing max means "no upper limit" (the score points only count up).
export const statRanges = {
  money: { min: 0 },
  skill: { min: 0, max: 100 },
  hunger: { min: 0, max: 100 },
  warmth: { min: 0, max: 100 },
  hangover: { min: 0, max: 3 },
  heat: { min: 0, max: 100 },
  dirtbag: { min: 0 },
  karma: { min: 0 },
};

export const defaultTuning = {
  // --- Start of a run ---
  startHunger: 20,
  startWarmth: 80,
  startSkill: 0,

  // --- Ticking, per phase that passes ---
  hungerPerPhase: 7,          // about 28 a day: a meal or two a day, or you collapse in 3 days
  hangoverDropPerDayPhase: 1, // morning and afternoon each clear one level
  warmthGainPerDayPhase: 5,   // the sun warms you in the morning and afternoon
  heatDropPerDay: 5,          // ranger heat cools off every morning (a nightly squat adds 8)...
  karmaPerExtraHeatDrop: 17,  // ...and 1 faster for every 17 karma: rangers go easier on nice people
  maxKarmaHeatDrop: 1,        // but karma never cools it by more than this extra per day

  // --- Nights ---
  // A night costs nightWarmthLossBase minus the warmth of every piece of gear you own
  // (beanie, tent, sleeping bag...), but never less than nightWarmthLossMin.
  nightWarmthLossBase: 32,    // with only a beanie: 27 a night, so even a fire every other night
                              // runs out in about 10 nights; the cheapo bag (18) makes it 9
  nightWarmthLossMin: 3,

  // --- Night raids on food left out in camp (outside the bear box) ---
  nightChipmunkChance: 0.5,   // chipmunks nibble one food item
  nightBearChance: 0.15,      // a bear takes all the food left out

  // --- Dropping food in a chase ---
  // Each food item dropped gives the threat this chance to stop for it, turning a caught
  // chase into an escape.
  droppedFoodDistractChance: 0.35,

  // --- Eating and drinking (use_item) ---
  hungerPerCalorie: 0.08,     // Top Ramen (380 kcal) takes off about 30 hunger
  boozeHangover: 1,           // each drink adds a level of hangover

  // --- Collapse from hunger ---
  // At maximum hunger you collapse and lose a day. Someone feeds you a little.
  hungerAfterCollapse: 70,
  collapsesBeforeClinic: 3,   // the third collapse sends you to the clinic

  // --- Travel ---
  travelPhases: 1,            // crossing the Valley by the map costs a phase

  // --- Crag climbing ---
  // Gain per send = (crag cap - skill) x cragGainRate, at least 1 while below the cap.
  cragGainRate: 0.25,
  hungerPenaltyFrom: 50,      // above this hunger, gains shrink...
  hungerPenaltyAtMax: 0.5,    // ...down to half at maximum hunger
  hangoverPenaltyPerLevel: 0.25, // each hangover level costs a quarter of the gain
  cragHunger: 4,              // climbing makes you hungrier on top of the phase it costs

  // --- Score (TASK.md 3.12) ---
  scoreSkillWeight: 10,
  scorePitchWeight: 25,
  scoreSummitBonus: 1000,     // multiplied by the wall's multiplier
  scoreDayLeftWeight: 50,     // only counted on a summit
  scorePointsPerFineDollar: 5, // points lost per whole dollar of fines
};

export type Tuning = typeof defaultTuning;
export type TuningOverrides = Partial<Tuning>;

// The numbers for this run: the defaults, with the run's overrides on top.
// It takes anything with a `tuning` field, which in practice is the GameState.
export function tune(state: { tuning: TuningOverrides }): Tuning {
  return { ...defaultTuning, ...state.tuning };
}
