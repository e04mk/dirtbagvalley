// window.__dv (contracts section 5): lets QA's Playwright scripts drive and inspect the game.
// Every change still goes through the sim's apply(), using its debug actions.

import type { Action, GameState, StatName, SimEvent, Weather } from '../sim';
import { act, currentState, startRun, replayEvents } from './session';
import { tapKey, ALL_GAME_KEYS } from './input';
import type { GameKey } from './input';
import { screenshotReady } from './ready';
import { paletteReport } from './screenPalette';
import type { PaletteReport } from './screenPalette';
import { climber } from './climber';
import type { Climber } from './climber';
import { currentModal } from './modal';
import { isFallbackFont } from './font';
import { resetForNewRun } from './newRun';
import { skipRunningChase } from './chaseControl';
import { skipRunningCrux } from './cruxControl';
import { worldFocus } from './worldFocus';
import { currentFlash, clearFlash } from './flash';
import { currentListView } from './listView';
import type { ListView } from './listView';
import { currentEndStep } from './endStep';
import { shownHint } from './statusLine';
import { climbStage } from './climbStage';
import { setWeatherPreview } from './weatherPreview';
import type { ClimbStage } from './climbStage';
import { currentPeople } from './people';
import { currentExchangeId, forceExchange } from './exchanges';
import type { EndStep } from './endStep';
import { audioReport } from './audio';
import type { AudioReport } from './audio';

export type DebugHook = {
  seed(n: number): void;
  state(): GameState;
  act(action: Action): SimEvent[];
  goto(locationId: string): void;
  give(itemId: string, n?: number): void;
  setStat(stat: StatName, value: number): void;
  press(key: GameKey, holdMs?: number): Promise<void>;
  screenshotReady(): Promise<void>;
  skipChase(success: boolean): void;
  skipCrux(success: boolean, placements?: number): void;
  clearFlash(): void;
  playConversation(id: string): boolean;
  previewWeather(weather: Weather | null): void;
  showEvents(events: SimEvent[]): void;
  people(): { id: string; name: string; x: number }[];
  // Engine extras (not in the contract yet): palette check and presentation state.
  paletteReport(): PaletteReport;
  view(): {
    climber: Climber; modal: string | null; fallbackFont: boolean; focus: string | null; focusId: string | null;
    flash: string | null; list: ListView | null; endStep: EndStep | null; hint: string;
    climbAnim: ClimbStage | null; bubbles: { speaker: string; text: string }[]; conversation: string | null;
    wall: { wallId: string; pitch: number; wallDay: number; pendingCrux: unknown } | null;
    audio: AudioReport;
  };
  keys: GameKey[];
};

declare global {
  interface Window {
    __dv?: DebugHook;
  }
}

export function installDebugHook(context: CanvasRenderingContext2D): void {
  window.__dv = {
    seed: n => { resetForNewRun(); startRun(n); },
    state: () => structuredClone(currentState()),
    act: action => act(action),
    goto: locationId => { act({ type: 'debug_goto', location: locationId }); },
    give: (itemId, n = 1) => { act({ type: 'debug_give', item: itemId, n }); },
    setStat: (stat, value) => { act({ type: 'debug_set_stat', stat, value }); },
    press: (key, holdMs = 0) => {
      if (!ALL_GAME_KEYS.includes(key)) throw new Error(`Unknown game key "${key}". Known: ${ALL_GAME_KEYS.join(', ')}`);
      return tapKey(key, holdMs);
    },
    screenshotReady,
    // Ends the running chase scene; with none running, reports the result straight to the sim.
    skipChase: success => {
      if (!skipRunningChase(success)) act({ type: 'chase_result', success, quality: success ? 1 : 0 });
    },
    // Ends the running crux scene; with none running, reports crux_result straight to the sim.
    skipCrux: (success, placements = 3) => {
      if (!skipRunningCrux(success, placements)) act({ type: 'crux_result', success, quality: success ? 1 : 0, placements });
    },
    clearFlash: () => clearFlash(),
    // Starts an ambient exchange now, if both people stand in this location.
    playConversation: id => forceExchange(id, currentPeople(), currentState().day),
    // Shows a weather on screen without touching the game state; null goes back to the real one.
    previewWeather: weather => setWeatherPreview(weather),
    // Shows and plays events (a 'found' pop-up) without changing the game state.
    showEvents: events => replayEvents(events),
    people: () => currentPeople().map(p => ({ id: p.npc.id, name: p.npc.name, x: p.x })),
    paletteReport: () => paletteReport(context),
    view: () => {
      const state = currentState();
      return {
        climber: structuredClone(climber), modal: currentModal(), fallbackFont: isFallbackFont(),
        focus: worldFocus()?.name ?? null, focusId: worldFocus()?.id ?? null, flash: currentFlash(),
        list: currentListView(), endStep: currentEndStep(), hint: shownHint(),
        climbAnim: climbStage(),
        bubbles: currentPeople().filter(person => person.bubble).map(person => ({ speaker: person.npc.id, text: person.bubble!.text })),
        conversation: currentExchangeId(),
        wall: state.wall !== null ? {
          wallId: state.wall.wallId,
          pitch: state.wall.pitch,
          wallDay: state.wall.wallDay,
          pendingCrux: state.wall.pendingCrux,
        } : null,
        audio: audioReport(),
      };
    },
    keys: ALL_GAME_KEYS,
  };
}
