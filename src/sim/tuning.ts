// Every number that balances the game, in one place, so QA and the lead can tune without
// touching the rules. Money is in cents (350 = $3.50).

// --- Time ---
export const totalDays = 30;          // day 30 is the last day; the first snow comes after it
export const phasesPerDay = 4;        // morning, afternoon, evening, night

// --- Start of a run ---
export const startMoney = 350;        // $3.50
export const startHunger = 20;
export const startWarmth = 80;
export const startSkill = 0;
export const startLocation = 'camp4';
// Worn-out shoes, a chalk bag and a beanie. Ids must match src/data/items.ts.
export const startKit: { item: string; n: number }[] = [
  { item: 'climbing_shoes', n: 1 },
  { item: 'chalk_bag', n: 1 },
  { item: 'beanie', n: 1 },
];

// --- Stat ranges ---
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

// --- Ticking, per phase that passes ---
export const hungerPerPhase = 6;          // about 24 a day: eat at least once a day
export const hangoverDropPerDayPhase = 1; // morning and afternoon each clear one level
export const warmthGainPerDayPhase = 5;   // the sun warms you in the morning and afternoon
export const heatDropPerDay = 3;          // ranger heat cools off slowly, once each morning

// --- Nights ---
// Warmth lost at night by the best shelter you have. Ids must match src/data/items.ts.
export const nightWarmthLossNoGear = 25;
export const nightWarmthLossWithBag = 5;
export const nightWarmthLossWithTent = 12;
export const sleepingBagItem = 'sleeping_bag';
export const tentItem = 'tent';
export const sleepRecoversWarmth = 0;     // tuned later; sleeping itself does not warm you yet

// --- Collapse from hunger ---
// At maximum hunger you collapse and lose a day. Someone feeds you a little.
export const hungerAfterCollapse = 70;
export const collapsesBeforeClinic = 3;   // the third collapse sends you to the clinic

// --- Travel ---
export const travelPhases = 1;            // crossing the Valley costs a phase

// --- Score (TASK.md 3.12) ---
export const scoreSkillWeight = 10;
export const scorePitchWeight = 25;
export const scoreSummitBonus = 1000;     // multiplied by the wall's multiplier
export const scoreDayLeftWeight = 50;     // only counted on a summit
export const scorePointsPerFineDollar = 5; // points lost per whole dollar of fines
