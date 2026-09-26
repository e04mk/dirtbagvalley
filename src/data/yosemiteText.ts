// Text that belongs to the Yosemite area: place names, help about the goal, endings and the
// end-screen story labels. Another area would bring its own file like this (TASK 11.1).

import type { Strings } from './schema';

export const yosemiteText: Strings = {
  // Location names (Location.name and the location sign read these)
  loc_camp4: 'Camp 4',
  loc_swan_slab: 'Swan Slab',
  loc_yosemite_village: 'Yosemite Village',
  loc_yosemite_lodge: 'Yosemite Lodge',
  loc_curry_village: 'Curry Village',
  loc_el_cap_meadow: 'El Cap Meadow',
  loc_manure_pile: 'Manure Pile',
  loc_cookie_cliff: 'Cookie Cliff',
  loc_ahwahnee: 'The Ahwahnee',
  loc_washington_column: 'Washington Column',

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
  chase_start_ranger: 'RANGER! RUN FOR THE BOULDERS!',
  chase_start_coyote: 'A COYOTE! GUARD YOUR SNACKS!',

  // Where you sleep tonight (state.camp changes)
  flash_camp_camp4: 'BACK AT YOUR SITE IN CAMP 4.',
  flash_camp_camp4_boulders: 'A CAVE UNDER THE BOULDERS. COLD. SECRET.',
  flash_camp_yosar_site: 'THE YOSAR SITE. LEGAL, AND ON CALL.',
  flash_yosar_callout: 'YOSAR CALL-OUT! A CARRY-OUT IN THE DARK.',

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
  story_eaten_energy_bar: 'Energy bars eaten: {n}',
  story_eaten_degnans_sandwich: "Degnan's sandwiches: {n}",
  story_eaten_coffee: 'Coffees: {n}',
  story_eaten_hot_cocoa: 'Hot cocoas: {n}',
  story_eaten_degnans_soup: 'Bowls of soup: {n}',
  story_drunk_beer: 'Beers: {n}',
  story_sends_swan_slab: 'Swan Slab sends: {n}',
  story_sends_after_six: 'After Six sends: {n}',
  story_sends_nutcracker: 'Nutcracker sends: {n}',
  story_sends_outer_limits: 'Outer Limits sends: {n}',
  story_sends_royal_arches: 'Royal Arches sends: {n}',
  story_sends_astroman: 'Astroman sends: {n}',
  story_escaped_ranger: 'Rangers outrun: {n}',
  story_caught_by_ranger: 'Citations collected: {n}',
  story_escaped_coyote: 'Coyotes shooed: {n}',
  story_caught_by_coyote: 'Snacks lost to coyotes: {n}',
  story_lounge_visits: 'Naps in the Ahwahnee: {n}',
  story_yosar_callouts: 'YOSAR carry-outs: {n}',
  story_nights_boulders: 'Nights under the boulders: {n}',
  story_eaten_pizza_hot: 'Hot slices bought: {n}',
  story_showers: 'Showers paid for: {n}',
  story_showers_stolen: 'Showers stolen: {n}',
  story_booty_found: 'Booty gear found: {n}',
  story_loot_found: 'Lucky finds: {n}',
  story_dark_sends: 'Sends in the dark: {n}',
  story_benighted: 'Nights stuck on the rock: {n}',
  story_escaped_bear: 'Bears outrun: {n}',
  story_caught_by_bear: 'Dinners lost to bears: {n}',
  story_food_dropped: 'Snacks thrown to wildlife: {n}',
  story_raided_by_bear: 'Bear raids on camp: {n}',
  story_raided_by_chipmunk: 'Snacks lost to chipmunks: {n}',
  story_sold_empty_can: 'Cans returned: {n}',
  story_sold_carabiner: 'Booty carabiners sold: {n}',
  story_sold_stopper: 'Booty stoppers sold: {n}',
  story_sold_stuck_nut: 'Stuck nuts sold: {n}',
  story_sold_lost_cam: 'Lost cams sold: {n}',
  story_cents_spent: 'Money spent: {money}',
  story_bails: 'Times you bailed off a wall: {n}',
  story_bivies: 'Nights bivied on a wall: {n}',
  story_eaten_wall_food: 'Wall food bags eaten: {n}',
  story_crux_falls: 'Falls at a crux: {n}',
  story_big_falls: 'Long, bad falls: {n}',
  story_gear_dropped: 'Gear dropped down a wall: {n}',
  story_wall_attempt_column: 'Attempts on the South Face: {n}',
  story_summit_column: 'Column summits: {n}',
  story_wall_attempt_half_dome: 'Attempts on Half Dome: {n}',
  story_summit_half_dome: 'Half Dome summits: {n}',
  story_wall_attempt_nose: 'Attempts on the Nose: {n}',
  story_summit_nose: 'Nose summits: {n}',
  story_wall_attempt_zodiac: 'Attempts on Zodiac: {n}',
  story_summit_zodiac: 'Zodiac summits: {n}',
  story_wall_attempt_sea: 'Attempts on Sea of Dreams: {n}',
  story_summit_sea: 'Sea of Dreams summits: {n}',
  story_raided_by_raven: 'Gear stolen by a raven: {n}',
  story_partner_dee: 'Days getting smoked by Dee: {n}',
  story_partner_lasse: 'Days climbing with Lasse: {n}',
  story_partner_skye: 'Days Skye forgot something: {n}',
  story_partner_nigel: 'Pints bought for Nigel: {n}',
  story_partner_big_walt: "Days hauling Big Walt's pig: {n}",

  // Wall summit/bail flavor (M3), shown on the topo screen; not the end-screen clipping.
  wall_column_summit: 'The South Face! Two days, one Kor Roof,\nzero regrets. Dinner Ledge was a good hotel.',
  wall_column_bail: 'Down we go. The Column will still be there.\nIt is not going anywhere. Neither is the rain.',
  wall_half_dome_summit: 'Thank God Ledge did not kill me. Half Dome!\nThe cables trail looks so easy from up here.',
  wall_half_dome_bail: 'Off Half Dome, empty-handed. Big Sandy Ledge\nwas nicer than my tent. I may go back for it.',
  wall_nose_summit: 'The Nose. THE NOSE. Past the Great Roof, past\nChanging Corners, past four days of Top Ramen.',
  wall_nose_bail: 'Off the Nose partway. The King Swing beat us.\nSomewhere below, our pendulum is still swinging.',
  wall_zodiac_summit: 'Zodiac, overhanging the whole way. My arms are\ndone. My arms are so, so done. Worth it.',
  wall_zodiac_bail: 'Down off Zodiac. The headwall said no today.\nIt will still say no tomorrow, probably.',
  wall_sea_summit: 'Sea of Dreams. Seven days of heads and hooks\nand almost nothing solid. I am never doing\nthat again. I am absolutely doing that again.',
  wall_sea_bail: 'Off Sea of Dreams. The rock up there does not\nwant company. Neither do I, right now.',
  story_dumpster_dives: 'Dumpsters dived: {n}',
  story_shifts_worked: 'Odd jobs worked: {n}',
  story_nights_paid: 'Nights paid for: {n}',
  story_nights_squatted: 'Nights squatted: {n}',
};
