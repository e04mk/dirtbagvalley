// How a run is told: the endings and the UI string table.

import type { EndCause } from './ids';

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

export type Strings = Record<string, string>;
