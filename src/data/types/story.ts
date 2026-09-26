// How a run is told: the endings, the end-screen tips, and the UI string table.

import type { Condition, EndCause } from './ids';

// How a run ends: a newspaper clipping or a postcard home. Text is looked up in strings.
export interface Ending {
  id: string;
  cause: EndCause;
  style: 'clipping' | 'postcard';
  paper?: string;      // masthead for clippings
  headlineId: string;  // strings key
  textId: string;      // strings key
  captionId?: string;  // clipping photo caption, strings key
  addressId?: string;  // postcard address, strings key
}

// A "why you failed and what to do differently" line on the end screen (contracts, end tips).
// The engine sorts by priority (highest first, ties keep list order, undefined counts as 0) and
// shows the first one whose cause (if given) matches the run's EndCause and whose when (if
// given) matches the final GameState - the same way a hotspot's when matches live state, just
// read once at the end instead of continuously: minSkill/minDirtbag/minKarma/minMoney against
// the final stat, hasItem against the final pack, flag/notFlag against flags ever set this run.
export interface EndTip {
  cause?: EndCause;
  when?: Condition;
  textId: string; // strings key, 52 chars x 4 lines like any other UI text
  priority?: number;
}

export type Strings = Record<string, string>;
