// Picks the one "what to try next time" tip for the end screen from content's endTips list:
// highest priority first (none counts as 0, ties keep list order), the first whose cause and
// `when` both match how the run ended.

import { endTips } from '../data';
import type { EndTip } from '../data';
import type { EndCause, GameState } from '../sim';
import { checkCondition } from '../sim';

function priorityOf(tip: EndTip): number {
  return tip.priority ?? 0;
}

export function pickEndTip(cause: EndCause, finalState: GameState): EndTip | null {
  // Array.sort is stable, so equal priorities stay in the order content wrote them.
  const byPriority = [...endTips].sort((a, b) => priorityOf(b) - priorityOf(a));
  const matching = byPriority.find(tip => (tip.cause === undefined || tip.cause === cause) && checkCondition(finalState, tip.when));
  return matching ?? null;
}
