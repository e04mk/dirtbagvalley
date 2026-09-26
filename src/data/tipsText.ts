// End-screen tip bodies (src/data/endTips.ts picks which one shows). Kept apart from
// strings.ts and yosemiteText.ts because there are a lot of them and they're all one job.

import type { Strings } from './schema';

export const tipsText: Strings = {
  // clinic: cold, hunger or a bad fall (systems tags the state, see endTips.ts).
  tip_clinic_cold: 'Cold got you. Get a wool blanket,\nthen the cheapo bag. A campfire\nhelps once a day; hot ramen and\nDegnan\'s coffee help too.',
  tip_clinic_hunger: 'Hunger got you. Pack snacks in a\nbackpack, use the bear box at\nnight, and eat before it hits 100.',
  tip_clinic_fall: 'A bad fall got you. Place more\ngear on cruxes, even if it slows\nyou down. A careful partner\nhelps too.',
  tip_clinic_general: 'Watch both cold and hunger: warm\ngear, hot food, and snacks packed\nahead of time keep you off the\nclinic bed.',
  // evicted: ranger heat maxed out.
  tip_evicted_had_money: 'You had cash. Pay the fee and skip\nthe squatting after night 7. Save\nthe stunts for the boulders.',
  tip_evicted_dirtbag: 'Hiding past night 7 racks up heat\nfast. A karma deed now and then\nkeeps the rangers off your back.',
  tip_evicted_yosar: 'A YOSAR carry-out is good karma\nand cools your heat fast. Ask the\ncaptain at Camp 4 to help out.',
  tip_evicted_general: 'Pay your first 7 nights if you\ncan, then boulder camp quiet.\nGetting seen too often adds heat.',
  // season_end: day 60 came with no summit.
  tip_season_skilled: 'Skill was not the problem. Time\nwas. Pick your wall and start its\ndays earlier next season.',
  tip_season_racked: 'You had a rack. Spend less time\nhustling cans, more time on the\ncrag ladder building skill.',
  tip_season_karma: 'High karma opens partners. Hire\none early: they bring a rack and\nsave you days once you are on it.',
  tip_season_general: 'Pick a goal wall at the Camp 4\nboard early. Used gear and\npartners make it cheaper than\nit looks.',
  // summit: you won. Point them at the next wall by the skill it takes.
  tip_summit_sea: 'You are ready for anything. Sea\nof Dreams next: bring hooks,\nbeaks, and a strong stomach.',
  tip_summit_nose: 'The Nose is close. A little more\nskill and a solid partner gets\nyou up El Cap next season.',
  tip_summit_column: 'Half Dome or the Column next.\nKeep building skill on the small\ncrags between wall days.',
  tip_summit_general: 'Nice top-out. Build skill on the\ncrags, dirtbag or karma, and\ntry a bigger wall next season.',
};
