// Clears everything the presentation remembers about the last run, before a new one starts:
// open overlays, queued messages and where the climber was standing.

import { closeAllModals } from './modal';
import { clearPresentations } from './presentQueue';
import { clearFlash } from './flash';
import { forgetPlayedExchanges } from './exchanges';
import { setClimbStage } from './climbStage';
import { setWeatherPreview } from './weatherPreview';
import { setListView } from './listView';
import { setEndStep } from './endStep';
import { climber } from './climber';
import { SCREEN_WIDTH } from './layout';

// Scenes that draw the climber register here, so they can rebuild for the new run's gender.
const restarters: (() => void)[] = [];

export function onNewRun(restart: () => void): void {
  restarters.push(restart);
}

export function resetForNewRun(): void {
  closeAllModals();
  clearPresentations();
  clearFlash();
  forgetPlayedExchanges();
  setClimbStage(null);
  setWeatherPreview(null);
  setListView(null);
  setEndStep(null);
  climber.x = SCREEN_WIDTH / 2;
  climber.facing = 1;
  climber.place = 'world';
  climber.jump = null;
  climber.walkPhase = 0;
  for (const restart of restarters) restart();
}
