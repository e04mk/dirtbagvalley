// Running a menu option: send its action to the sim, then show its dialogue or store.
// Used by the world, the camp strip and the context menu, so they all behave the same.

import type { MenuOption } from './hotspots';
import { act, currentState } from './session';
import { present } from './presentQueue';
import { flash } from './flash';
import { t } from '../ui/strings';

export function runOption(option: MenuOption): void {
  if (!option.enabled) {
    flash(t(option.reason ?? 'reason_not_now'));
    return;
  }
  // Sleeping gets the fade-to-black; the Sleep scene sends the action while the screen is dark.
  if (option.action?.type === 'sleep') {
    present({ scene: 'Sleep', modal: 'sleep' });
    return;
  }
  if (option.action) {
    const events = act(option.action);
    // A rejected action (no money, closed) shows its reason instead of the follow-up.
    if (events.some(event => event.type === 'rejected')) return;
  }
  if (option.opens === 'pack') present({ scene: 'Pack', modal: 'pack' });
  // The Visitor Center's board: tomorrow's weather, as a pop-up.
  if (option.opens === 'forecast') flash(`${t('forecast_title')}\n${t(`forecast_${currentState().weather.tomorrow}`)}`);
  if (option.opens === 'goals') present({ scene: 'Goals', modal: 'goals' });
  if (option.dialogue) present({ scene: 'Dialogue', modal: 'dialogue', data: { id: option.dialogue } });
  if (option.store) {
    present({ scene: 'Store', modal: 'store', data: { storeId: option.store, verb: option.storeVerb, hotspotId: option.hotspotId, locationId: option.locationId } });
  }
}

// One option runs at once; several open the context menu (TASK.md section 4).
export function interactWith(title: string, options: MenuOption[]): void {
  if (options.length === 0) return;
  if (options.length === 1) {
    runOption(options[0]);
    return;
  }
  present({ scene: 'Menu', modal: 'menu', data: { title, options } });
}
