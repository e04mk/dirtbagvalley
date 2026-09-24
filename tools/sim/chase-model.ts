// How the bot does in the chase mini-game: a made-up but skill-based chance, since the real
// chase is played by a person. Uses the sim's seeded RNG, so bot runs are repeatable.
import { nextRandom } from '../../src/sim/rng';
import type { GameState } from '../../src/sim/types';

// Base chance of escaping an easy chase, and how much each thing moves it.
const escapeAtZeroDifficulty = 0.9;
const difficultyPenalty = 0.6;       // at difficulty 1 you lose 0.6 of the chance
const skillBonusPerPoint = 0.002;    // skill 100 adds 0.2
const hungerPenaltyPerPoint = 0.002; // hunger 100 takes 0.2
const hangoverPenaltyPerLevel = 0.05;

export function escapeChance(state: GameState, difficulty: number): number {
  const chance = escapeAtZeroDifficulty
    - difficultyPenalty * difficulty
    + skillBonusPerPoint * state.stats.skill
    - hungerPenaltyPerPoint * state.stats.hunger
    - hangoverPenaltyPerLevel * state.stats.hangover;
  return Math.min(0.95, Math.max(0.05, chance));
}

// Returns the outcome and the bot's next RNG state (kept apart from the game's own RNG).
export function rollChase(state: GameState, difficulty: number, botRng: number): { success: boolean; quality: number; botRng: number } {
  const roll = nextRandom(botRng);
  const chance = escapeChance(state, difficulty);
  const success = roll.value < chance;
  return { success, quality: success ? 1 - roll.value / chance : 0, botRng: roll.next };
}
