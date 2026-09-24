// Text that belongs to the Yosemite area: place names, help about the goal, endings and the
// end-screen story labels. Another area would bring its own file like this (TASK 11.1).

import type { Strings } from './schema';

export const yosemiteText: Strings = {
  // Location names (Location.name and the location sign read these)
  loc_camp4: 'Camp 4',
  loc_swan_slab: 'Swan Slab',
  loc_yosemite_village: 'Yosemite Village',

  // The map
  map_title: 'Yosemite Valley',

  help_goal: 'Pick a wall at the bulletin board. Get the skill,\ngear, food, water and partner it needs. Climb it\nbefore the snow comes on Day 30.',

  // End causes, as the high-score table shows them
  end_cause_summit: 'SUMMIT',
  end_cause_season_end: 'SNOWED OUT',
  end_cause_evicted: 'EVICTED',
  end_cause_clinic: 'CLINIC',

  // Endings (see endings.ts). {name} is the player, {wall} the goal wall, {day} the day.
  end_summit_headline: 'SWEDE TOPS OUT, ASKS FOR PIZZA',
  end_summit_text: 'A broke Swedish climber topped out on {wall}\nthis week. "It was cold," {name} said. "It is\nalways cold. But the view, ja." Rangers report\nthe climber then ate a whole pizza on the summit.',
  end_snow_headline: 'Greetings from Yosemite',
  end_snow_text: 'Dear Mamma. The snow came, and the walls are\nclosed. {wall} must wait. I ate much Top Ramen.\nIt is cold. It is always cold. Home soon.\n\nHugs, {name}',
  end_evicted_headline: 'RANGERS EVICT CAMP 4 SWEDE',
  end_evicted_text: 'Rangers escorted a foreign climber out of the\npark on Day {day}, citing unpaid fees, dumpsters\nand "the smell." {name} said: "The bears do\nworse, and nobody evicts them."',
  end_clinic_headline: 'Hello from the clinic',
  end_clinic_text: 'Dear Mamma. I am in the clinic. It is warm, and\nthere is Jell-O. The doctor says I must eat more\nthan Top Ramen. I said: with what money?\n\nHugs, {name}',

  // Chase openers, one per threat (chase_start_<threat>)
  chase_start_bear: 'A BEAR! RUN!',

  // Falling asleep in camp
  sleep_fade: 'NIGHT FALLS ON CAMP 4...',

  // Clipping photo captions (13 x 2) and the postcard address (17 x 4, one line per rule)
  end_summit_caption: 'On top, and\nstill hungry.',
  end_evicted_caption: 'The accused,\nand a bear.',
  end_postcard_address: 'Mamma\nStorgatan 7\n442 31 Kungälv\nSWEDEN',

  // {wall} when no goal wall was picked ("El Cap must wait.")
  end_no_wall: 'El Cap',

  // Story lines on the end screen, one per sim tally id. {n} is the count.
  story_eaten_top_ramen: 'Top Ramen eaten: {n}',
  story_eaten_pizza_slice: 'Pizza slices eaten: {n}',
  story_eaten_day_old_bagel: 'Day-old bagels eaten: {n}',
  story_eaten_canned_beans: 'Cans of beans eaten cold: {n}',
  story_eaten_granola_bar: 'Granola bars eaten: {n}',
  story_eaten_degnans_sandwich: "Degnan's sandwiches: {n}",
  story_eaten_coffee: 'Coffees: {n}',
  story_drunk_beer: 'Beers: {n}',
  story_sends_swan_slab: 'Swan Slab sends: {n}',
  story_booty_found: 'Booty gear found: {n}',
  story_escaped_bear: 'Bears outrun: {n}',
  story_caught_by_bear: 'Dinners lost to bears: {n}',
  story_food_dropped: 'Snacks thrown to wildlife: {n}',
  story_raided_by_bear: 'Bear raids on camp: {n}',
  story_raided_by_chipmunk: 'Snacks lost to chipmunks: {n}',
  story_sold_empty_can: 'Cans returned: {n}',
  story_sold_carabiner: 'Booty carabiners sold: {n}',
  story_sold_stopper: 'Booty stoppers sold: {n}',
  story_cents_spent: 'Money spent: {money}',
  story_dumpster_dives: 'Dumpsters dived: {n}',
  story_shifts_worked: 'Odd jobs worked: {n}',
  story_nights_paid: 'Nights paid for: {n}',
  story_nights_squatted: 'Nights squatted: {n}',
};
