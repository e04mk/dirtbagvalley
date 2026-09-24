// Bot strategies: each one is a player style for the day planner (planner.ts), except "waiter",
// which only lets time pass (a smoke test).
import type { GameState } from '../../src/sim/types';
import { plan, type Choice, type Style } from './planner';

export type Strategy = (state: GameState) => Choice;

// The reference payer (lead's decision): an *active* karma player. It pays the Camp 4 fee every
// night, takes the karma option of every tip, goes to the village every other day (the afternoon
// shift, then Degnan's evening job), climbs Swan Slab to the cap and works the slab jobs, picks up
// the fire-ring cans, uses the fire, and buys a bag as soon as it can.
const payer: Style = {
  eatAt: 45, foodToCarry: 3, climbs: true, slabJobs: true, villageEvening: 'work',
  usesFire: true, fireAtNight: false, buysGear: true, steals: false, village: 'every_other_day',
  fee: 'pay', mixPayAtHeat: 0, moral: 'karma',
};

const styles: Record<string, Style> = {
  payer,
  // The old reference: pays and takes karma tips, but only goes to the village when it needs
  // food and heads home after the shift (no evening work).
  passive_payer: { ...payer, village: 'when_needed', villageEvening: 'home' },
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
  // Never buys warm gear: how many nights does one fire a day buy? (target 8-10)
  no_gear: { ...payer, buysGear: false },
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
  strategies[name] = (state) => plan(state, style);
}
