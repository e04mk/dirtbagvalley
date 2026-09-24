// Yosemite Valley, autumn 1994: where a run starts, what you start with and when it ends.
// Everything that makes this "Yosemite" rather than another area starts here (TASK 11.1).

import type { Area } from './schema';

export const area: Area = {
  id: 'yosemite',
  name: 'Yosemite Valley',
  startLocation: 'camp4',
  campLocation: 'camp4',
  startDate: '1994-09-01',
  seasonDays: 30,             // the first snow closes the high walls around 1 October
  seasonEnd: { cause: 'season_end', textId: 'end_snow_text' },
  startMoney: 350,            // $3.50
  currency: { symbol: '$', format: 'money_format' },
  startKit: ['climbing_shoes', 'chalk_bag', 'beanie'],
  introDialogue: 'intro_wake', // the raven intro in Camp 4
  // Settle the night at the Sunnyside sign (pay, or squat on purpose); otherwise it is squatting.
  campsite: {
    settledFlag: 'today_camp4_settled',
    unsettledNight: { heat: 8, dirtbag: 3, karma: 0, tally: 'nights_squatted' },
  },
};
