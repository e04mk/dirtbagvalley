// Bot strategies: each one is a player style for the day planner (planner.ts), except "waiter",
// which only lets time pass (a smoke test).
import type { GameState } from '../../src/sim/types';
import { plan, type Choice, type Style } from './planner';

// wallId is the run's goal wall (--wall), so a Strategy can work toward it without every style
// needing its own copy of the wall logic; see wallStep in wallPlan.ts.
export type Strategy = (state: GameState, wallId: string) => Choice;

// The reference payer (lead's decision, TASK.md 9): an *active* karma player. It pays the Camp 4
// fee every night, takes the karma option of every tip, and works evenings: every other day the
// village for the afternoon shift and Degnan's evening job. It climbs Swan Slab to the cap, works
// the slab jobs, climbs the gear ladder (the blanket on the Camp 4 board, then the cheapo bag) and
// eats warm food when it's cold.
const payer: Style = {
  eatAt: 45, foodToCarry: 3, climbs: true, slabJobs: true, villageEvening: 'work',
  usesFire: true, fireAtNight: true, buysGear: true, eatsForWarmth: true, eatsWarmFood: true, steals: false, climbsHigher: true, gearBeforeBag: false,
  village: 'every_other_day', fee: 'pay', mixPayAtHeat: 0, moral: 'karma',
};

const styles: Record<string, Style> = {
  payer,
  // The skill-path player: climbing gear right after the blanket, the bag after that.
  climber: { ...payer, gearBeforeBag: true },
  // A passive karma player: pays the fee and takes the karma tips, climbs, but takes no paid
  // slab jobs, goes to the village only for food, heads home after the shift and never buys warm food.
  passive_payer: { ...payer, slabJobs: false, village: 'when_needed', villageEvening: 'home', eatsForWarmth: false },
  // The payer that skips Degnan's to travel home in the evening and light the fire at night.
  payer_home_fire: { ...payer, villageEvening: 'home' },
  // Never pays; each squatted night costs ranger heat. Takes the money options.
  squatter: { ...payer, fee: 'squat', moral: 'money' },
  // Squats until heat reaches 40, then pays; karma options (karma cools heat).
  mixer: { ...payer, fee: 'mix', mixPayAtHeat: 40 },
  // Ignores the sign completely: must play like a squatter now that unpaid nights count.
  fee_dodger: { ...payer, fee: 'skip', moral: 'money' },
  // Follows the money: the village every day, no climbing or slab work.
  greedy: { ...payer, village: 'every_day', climbs: false, slabJobs: false, moral: 'money' },
  // Like payer, but dives at dusk in place of the evening job: more food, and the bears.
  dusk_diver: { ...payer, villageEvening: 'dive' },
  // Never buys warm gear and eats only cold food: how many nights does the fire alone buy? (target 6-10)
  no_gear: { ...payer, buysGear: false, eatsForWarmth: false, eatsWarmFood: false },
  // Does the minimum: hangs around camp (free cans and tips, the fire), goes to the village only
  // when out of food and straight home after, no climbing and no paid slab jobs.
  lazy: { ...payer, climbs: false, slabJobs: false, village: 'when_needed', villageEvening: 'home' },
  // The dirtbag: also pockets beans and raids strangers' bear boxes (ranger heat).
  thief: { ...payer, steals: true, fee: 'squat', moral: 'money' },
  // Eats only when starving and carries little: should collapse sometimes.
  careless: { ...payer, eatAt: 90, foodToCarry: 1 },
};

function waiter(state: GameState): Choice {
  return state.phase === 'night' ? { action: { type: 'sleep' }, why: 'sleep' } : { action: { type: 'wait' }, why: 'wait' };
}

export const strategies: Record<string, Strategy> = { waiter };
for (const [name, style] of Object.entries(styles)) {
  strategies[name] = (state, wallId) => plan(state, style, wallId);
}
