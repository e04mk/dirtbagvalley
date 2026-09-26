// Every number that balances the game, in one place, so QA and the lead can tune without
// touching the rules. Facts about the area (season length, start money, start kit) live in
// src/data/area.ts instead. Money is in cents (350 = $3.50).
//
// The rules read these numbers through tune(state), so the balance bot can try other values in
// one run (newRun(seed, { hungerPerPhase: 8 })) without changing this file.

// --- Fixed rules (not tunable per run) ---
export const phasesPerDay = 4;           // morning, afternoon, evening, night
export const dailyFlagPrefix = 'today_'; // flags with this prefix are cleared at dawn
export const headlampItem = 'headlamp';  // owning one lets you climb crags in the dark
export const backpackItem = 'backpack';  // carries your food up the crag (the snack-bag rule)
export const haulBagItem = 'haul_bag';   // carries your food up a wall (the snack-bag rule)
export const wallFoodItem = 'wall_food'; // one person-day of food on a wall
export const waterItem = 'water_jug';    // one person-day of water on a wall
export const portaledgeItem = 'portaledge'; // makes any pitch a ledge you can bivy on
export const stormFlyItem = 'storm_fly'; // halves a storm's cost on a bivy
export const peoplePerWallTeam = 2;      // you and the partner eat and drink supplies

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
  hungerPerPhase: 8,          // about 32 a day: two meals a day, or you collapse in under 3 days
  hangoverDropPerDayPhase: 1, // morning and afternoon each clear one level
  warmthGainPerDayPhase: 5,   // the sun warms you in the morning and afternoon
  heatDropPerDay: 5,          // ranger heat cools off every morning (a nightly squat adds 8)...
  karmaPerExtraHeatDrop: 17,  // ...and 1 faster for every 17 karma: rangers go easier on nice people
  maxKarmaHeatDrop: 1,        // but karma never cools it by more than this extra per day

  // --- Nights ---
  // A night costs nightWarmthLossBase minus the warmth of every piece of gear you own
  // (beanie, tent, sleeping bag...), but never less than nightWarmthLossMin.
  nightWarmthLossBase: 34,    // with only a beanie: 29 a night, so one fire a day runs out in
                              // about 8 nights; the cheapo bag (18) makes it 11
  nightWarmthLossMin: 3,

  // --- Night raids on food left out in camp (outside the bear box) ---
  nightChipmunkChance: 0.5,   // chipmunks nibble one food item
  nightBearChance: 0.15,      // a bear takes all the food left out

  // --- Dropping food in a chase ---
  // Each food item dropped gives the threat this chance to stop for it, turning a caught
  // chase into an escape.
  droppedFoodDistractChance: 0.35,

  // --- Borrowing gear ---
  loanReturnKarma: 3,         // giving gear back on time
  loanOverdueKarma: 15,       // a loan past its due day: karma crashes

  // --- Weather (the chances per day are area data) ---
  coldSnapNightExtra: 8,      // a cold snap makes the night cost this much more
  stormNightExtra: 20,        // a storm night is brutal, even in a tent

  // --- Rangers: the dawn sweep of the campground ---
  dawnSweepBase: 0.02,        // a sweep can come any morning...
  dawnSweepPerHeat: 0.004,    // ...likelier with heat (heat 50 adds 0.2)...
  dawnSweepAfterSquat: 0.2,   // ...and after a squatted night

  // --- Eating and drinking (use_item) ---
  hungerPerCalorie: 0.08,     // Top Ramen (380 kcal) takes off about 30 hunger
  boozeHangover: 1,           // each drink adds a level of hangover

  // --- Snacks in the backpack (pack_snack, eat_carried) ---
  // A snack is cold food (no warmth: it needs no fire) that weighs at most this many pounds.
  packSnackMaxWeight: 1,
  packSnackSlots: 3,          // snacks the backpack holds at once

  // --- Loot (what can be found where is src/data/loot.ts) ---
  lootChanceFactor: 1,        // scales every loot chance; keep loot under ~$0.40 a day (TASK.md 9)

  // --- Collapse from hunger ---
  // At maximum hunger you collapse and lose a day. Someone feeds you a little.
  hungerAfterCollapse: 60,    // low enough that the lost day (4 phases) cannot collapse you again
  collapsesBeforeClinic: 3,   // the third collapse sends you to the clinic

  // --- Travel ---
  travelPhases: 1,            // crossing the Valley by the map costs a phase

  // --- Crag climbing ---
  // Gain per send = (crag cap - skill) x cragGainRate, at least 1 while below the cap.
  cragGainRate: 0.38,         // near a crag's cap in about 5 sends
  hungerPenaltyFrom: 50,      // above this hunger, gains shrink...
  hungerPenaltyAtMax: 0.5,    // ...down to half at maximum hunger
  hangoverPenaltyPerLevel: 0.25, // each hangover level costs a quarter of the gain
  cragHunger: 4,              // climbing makes you hungrier on top of the phase it costs
  cragChipmunkChance: 0.4,    // food left at the base: chipmunks eat one item...
  cragRavenChance: 0.15,      // ...and a raven may unzip the bag
  cragRavenTakes: 2,          // items a raven gets away with
  darkClimbBenightedChance: 0.5, // climbing in the dark without a headlamp: chance to be stuck
  benightedWarmthLoss: 60,    // a night stuck on the rock (instead of the normal night cold)

  // --- Big walls (contracts: M3) ---
  maxWallAttempts: 2,         // one try and one retry
  pitchPhaseCost: 0.5,        // two pitches per phase
  // A normal pitch goes with chance pitchBaseChance + (skill - difficulty) x pitchChancePerSkill
  // + partner bonus, minus hunger / pitchHungerDivisor, hangover, cold and storm penalties.
  pitchBaseChance: 0.55,
  pitchChancePerSkill: 0.03,
  pitchHungerDivisor: 400,    // hunger 80 costs 0.2
  pitchHangoverPenalty: 0.08, // per hangover level
  pitchColdBelow: 30,         // below this warmth your fingers go numb...
  pitchColdPenalty: 0.1,      // ...and cost this much
  pitchStormPenalty: 0.2,
  pitchChanceMin: 0.05,
  pitchChanceMax: 0.97,
  pitchFailLosePhaseChance: 0.5, // a failed pitch loses a phase; otherwise you drop a piece of gear
  cruxSkillGain: 5,           // skill for a clean crux (quality 1); scaled down by quality
  cruxFallFood: 1,            // wall_food lost when you fall at a crux (the haul bag swings)...
  cruxFallFoodChance: 0.25,   // ...but only this often, or a few falls starve a whole party
  bigFallClinicChance: 0.2,   // a big fall (too little gear placed) ends in the clinic...
  bigFallBailChance: 0.5,     // ...or shakes you off the wall; otherwise you lose a phase and go on
  bivyLedgeWarmth: 6,         // a real bivy ledge takes this off the night's cold...
  portaledgeWarmth: 12,       // ...a portaledge more
  stormFlyFactor: 0.5,        // a storm fly halves the storm's extra cold
  bivyFoodHunger: 50,         // your day's wall_food at a bivy takes this off (a wall day costs ~32)
  bivyMissingFoodHunger: 15,  // per missing wall_food at a bivy
  bivyMissingWaterWarmth: 10, // per missing water_jug at a bivy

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
