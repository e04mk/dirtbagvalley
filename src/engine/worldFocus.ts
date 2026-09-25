// What the climber is standing in front of right now (the highlighted hotspot or person), so
// the status bar can show "[E] BEAR BOX" (or just "[E] LOOK" when the name is too long) and
// the debug hook can report it.

import type { Target } from './hotspots';
import { optionsFor } from './hotspots';
import { currentState } from './session';
import type { GameState } from '../sim';
import { t } from '../ui/strings';

export type Focus = {
  id: string;
  name: string;
  verb: string;   // what E does, for a short hint: the one action's verb, or "Menu"
};

let focus: Focus | null = null;
// The options only change with the target or the game state, so work them out once, not
// every frame.
let workedOutFor: { targetId: string; state: GameState } | null = null;

export function updateWorldFocus(target: Target | null, locationId: string): void {
  if (!target) {
    focus = null;
    workedOutFor = null;
    return;
  }
  const state = currentState();
  if (focus && workedOutFor && workedOutFor.targetId === target.id && workedOutFor.state === state) return;
  const options = optionsFor(state, target, locationId);
  const only = options.length === 1 ? options[0] : null;
  const verb = only?.verb ? t(`verb_${only.verb}`) : t('verb_menu');
  focus = { id: target.id, name: target.name, verb };
  workedOutFor = { targetId: target.id, state };
}

export function worldFocus(): Focus | null {
  return focus;
}

// The ▲/▼ path you're standing at, so the hint line can say "[UP] GO IN" or "[DOWN] GO DOWN".
export type NearPath = { to: string; side: 'up' | 'down' };
let nearPath: NearPath | null = null;

export function setNearPath(path: NearPath | null): void {
  nearPath = path;
}

export function nearPathExit(): NearPath | null {
  return nearPath;
}
