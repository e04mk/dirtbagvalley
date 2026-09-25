// Everything that happens as a new day starts: the weather turns over, today's partner goes
// home, overdue loans come due, limited stock is restocked, and the rangers may sweep the camp.

import type { GameState, SimEvent } from './types';
import { advanceWeather } from './weather';
import { dawnSweep } from './campsite';
import { chargeOverdueLoans } from './loans';
import { restockStores } from './shops';

export function dawn(draft: GameState, squatted: boolean, events: SimEvent[]): void {
  advanceWeather(draft, events);
  draft.partnerToday = null;
  chargeOverdueLoans(draft, events);
  restockStores(draft);
  dawnSweep(draft, squatted, events);
}
