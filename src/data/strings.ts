// All interface text, looked up by key; the engine fills in {placeholders}.
// Generic UI text lives here; anything that says "Yosemite" lives in yosemiteText.ts.

import type { Strings } from './schema';
import { yosemiteText } from './yosemiteText';

const uiStrings: Strings = {
  // Status bar key hints: keys in brackets, all caps, like the style demo.
  hint_walk: '[<][>] WALK',
  hint_jump: '[SPACE] JUMP',
  hint_run: '[SHIFT] RUN',
  hint_camp_down: '[DOWN] YOUR CAMP',
  hint_camp_up: '[UP] BACK',
  hint_enter: '[UP] GO IN',
  hint_act: '[E] {label}',
  hint_help: '[H] HELP',
  hint_help_close: '[H] [ESC] CLOSE HELP',
  hint_pack: '[I] PACK',
  hint_map: '[M] MAP',
  hint_menu: '[UP][DOWN] CHOOSE  [E] DO IT  [ESC] BACK',
  hint_dialogue_next: '[E] NEXT',
  hint_dialogue_choice: '[1-4] CHOOSE',
  hint_pause: '[ESC] RESUME',

  // Day clock and stats
  status_day: 'DAY {day} - {phase}',
  phase_morning: 'MORNING',
  phase_afternoon: 'AFTERNOON',
  phase_evening: 'EVENING',
  phase_night: 'NIGHT',
  stat_skill: 'SKILL',
  stat_food: 'FOOD',
  stat_warmth: 'WARMTH',
  strip_site: 'YOUR SITE #12',
  // Money is stored in cents; the engine fills in whole dollars and two-digit cents.
  money_format: '${dollars}.{cents}',

  // Context menu verbs (an action's own label wins when it has one)
  verb_look: 'Look',
  verb_take: 'Take',
  verb_use: 'Use',
  verb_talk: 'Talk',
  verb_give: 'Give',
  verb_buy: 'Buy',
  verb_climb: 'Climb',
  verb_dive: 'Dive',
  verb_sleep: 'Sleep',

  // Short flashes in the status bar when something happens
  flash_item_gained: '+{n} {item}',
  flash_item_lost: '-{n} {item}',
  flash_night_cold: 'COLD NIGHT: -{n} WARMTH',
  flash_collapsed: 'YOU COLLAPSED. A DAY IS GONE.',
  flash_stashed: 'IN THE BEAR BOX: {n} {item}',
  flash_unstashed: 'OUT OF THE BEAR BOX: {n} {item}',
  flash_raid_chipmunk: 'CHIPMUNKS ATE {n} {item}!',
  flash_raid_bear: 'A BEAR TOOK {n} {item}!',

  // Menus: pack, map, store
  hint_pack_keys: '[<][>] PICK  [E] USE  [L] LOOK  [ESC] CLOSE',
  hint_map_keys: '[UP][DOWN] PICK  [E] GO  [ESC] CLOSE',
  hint_store_keys: '[UP][DOWN] PICK  [E] BUY  [ESC] LEAVE',
  hint_sell_keys: '[UP][DOWN] PICK  [E] RETURN  [ESC] LEAVE',
  pack_title: 'YOUR PACK',
  pack_empty: 'EMPTY. TYPICAL.',
  pack_calories: '{n} KCAL',
  pack_warmth: '+{n} WARMTH',
  pack_weight: '{n} LB',
  store_title: '{name}',
  store_closed: 'CLOSED. COME BACK IN THE MORNING.',
  store_empty: 'NOTHING FOR SALE.',
  store_nothing_to_sell: 'YOU HAVE NOTHING THEY WANT.',
  price_format: '{price}',
  closed: 'CLOSED',
  no_money: 'NOT ENOUGH MONEY.',

  // Chases (the threat's own lines are in threats.ts)
  hint_chase: '[<][>] RUN  [UP] JUMP  [DOWN] SLIDE  [F] DROP FOOD',
  chase_escaped: 'YOU GOT AWAY!',
  chase_caught: 'CAUGHT!',
  chase_no_food: 'NO FOOD TO DROP!',

  // Why the sim said no (one per rejection reason)
  reason_no_money: 'NOT ENOUGH MONEY.',
  reason_closed: 'CLOSED RIGHT NOW.',
  reason_not_tired: 'TOO EARLY TO SLEEP.',
  reason_cant_use: 'YOU CANNOT USE THAT.',
  reason_missing_gear: 'YOU NEED MORE GEAR FOR THIS.',
  reason_not_here: 'NOT HERE.',
  reason_not_sold: 'THEY DO NOT SELL THAT.',
  reason_not_wanted: 'THEY DO NOT WANT THAT.',
  reason_no_item: 'YOU DO NOT HAVE THAT.',
  reason_no_food: 'NO FOOD. TYPICAL.',
  reason_not_in_box: 'THAT IS NOT IN THE BOX.',
  reason_not_at_camp: 'ONLY AT YOUR CAMP.',
  reason_no_crag: 'NOTHING TO CLIMB HERE.',
  reason_already_here: 'YOU ARE ALREADY HERE.',
  reason_in_chase: 'RUN FIRST, TALK LATER!',
  reason_no_chase: 'NOTHING IS CHASING YOU.',
  reason_run_over: 'THE SEASON IS OVER.',
  reason_not_now: 'NOT NOW.',

  // End screen and high-score entry
  score_title: 'YOUR SCORE',
  score_dirtbag: 'DIRTBAG',
  score_karma: 'KARMA',
  score_climbing: 'CLIMBING',
  score_total: 'TOTAL',
  end_story_title: 'THE STORY OF YOUR SEASON',
  hint_end_next: '[E] NEXT',
  highscore_title: 'HIGH SCORES',
  initials_prompt: 'A NEW HIGH SCORE! ENTER YOUR INITIALS',
  hint_initials: '[UP][DOWN] LETTER  [<][>] MOVE  [E] OK',
  hs_columns: 'NAME  SCORE  DIRTBAG  KARMA  CLIMB  END',
  hs_empty: 'No scores yet. Go get dirty.',
  hint_hs_again: '[E] PLAY AGAIN',
  hint_new_run: '[E] NEW RUN',

  // Pause and help
  pause_title: 'Paused',
  help_title: 'How to be a dirtbag',
  help_keys: '<> walk  Shift run  Space jump  E do things\nUp go in  Down your camp  I pack  M map  Esc pause',
};

// The table scenes use: the generic UI text plus the current area's text.
export const strings: Strings = { ...uiStrings, ...yosemiteText };
