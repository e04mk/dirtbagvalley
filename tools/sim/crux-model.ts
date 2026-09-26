// How the bot does at a crux mini-game (the arrow-key/gear-placement exercise a person plays for
// real): a made-up, skill-based chance and a fixed quality on a clean send, mirroring the shape of
// chase-model.ts. Uses the bot's own seeded RNG, kept apart from the game's, so bot runs stay
// repeatable.
import { nextRandom } from '../../src/sim/rng';
import type { CruxParams, GameState } from '../../src/sim/types';
import type { Pitch } from '../../src/data';

// Base chance on a crux exactly at your skill level, and how much a skill point moves it. Cruxes
// are the hard pitches, so they're tighter around 50/50 than a normal pitch's chance.
const baseChance = 0.55;
const perSkillPoint = 0.012;
const hungerPenaltyPerPoint = 0.002;
const minChance = 0.05;
const maxChance = 0.95;

export function cruxChance(state: GameState, pitch: Pitch): number {
  const chance = baseChance + (state.stats.skill - pitch.difficulty) * perSkillPoint - state.stats.hunger * hungerPenaltyPerPoint;
  return Math.min(maxChance, Math.max(minChance, chance));
}

// The crux is not played move by move here (that's the point of a stand-in): a clean send always
// gets the same fixed quality, and a fall's gear placements vary with how far over your head the
// pitch was, which decides whether it's a small fall or a big one (src/sim/wallPitch.ts).
const cleanQuality = 0.7;

export function rollCrux(
  state: GameState, pitch: Pitch, crux: CruxParams, botRng: number,
): { success: boolean; quality: number; placements: number; botRng: number } {
  const successRoll = nextRandom(botRng);
  const gearRoll = nextRandom(successRoll.next);
  const chance = cruxChance(state, pitch);
  const success = successRoll.value < chance;
  const fullGear = Math.max(1, Math.round(crux.moves / crux.gearSpacing));
  // On a fall, gear placed so far tracks the skill margin: run it out on a pitch above your
  // head, place more carefully on one closer to your level.
  const margin = state.stats.skill - pitch.difficulty;
  const gearFactor = success ? 0.85 : Math.min(0.9, Math.max(0.15, 0.5 + margin / 100));
  const placements = Math.max(0, Math.round(fullGear * gearFactor * (0.7 + 0.6 * gearRoll.value)));
  return { success, quality: success ? cleanQuality : 0, placements, botRng: gearRoll.next };
}
