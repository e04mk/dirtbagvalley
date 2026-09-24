// One ending per EndCause: a Yosemite Sentinel clipping or a postcard home to mamma.
// The text is in yosemiteText.ts; the engine fills in {name}, {wall} and {day} and reflows it
// into the artist's boxes (limits in public/assets/gfx/end-screens.json).

import type { Ending } from './schema';

export const endings: Ending[] = [
  {
    id: 'end_summit', cause: 'summit', style: 'clipping', paper: 'Yosemite Sentinel',
    headlineId: 'end_summit_headline', textId: 'end_summit_text', captionId: 'end_summit_caption',
  },
  {
    id: 'end_snow', cause: 'season_end', style: 'postcard',
    headlineId: 'end_snow_headline', textId: 'end_snow_text', addressId: 'end_postcard_address',
  },
  {
    id: 'end_evicted', cause: 'evicted', style: 'clipping', paper: 'Yosemite Sentinel',
    headlineId: 'end_evicted_headline', textId: 'end_evicted_text',
    captionId: 'end_evicted_caption',
  },
  {
    id: 'end_clinic', cause: 'clinic', style: 'postcard',
    headlineId: 'end_clinic_headline', textId: 'end_clinic_text', addressId: 'end_postcard_address',
  },
];
