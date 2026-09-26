// What the player says when looking at things at the Lodge, Curry Village, El Cap Meadow and
// the crags (M2). One node each, spoken by the player.

import type { Dialogue } from '../schema';

function look(id: string, text: string): Dialogue {
  return { id, nodes: { start: { speaker: 'player', text } } };
}

export const valleyLookDialogues: Dialogue[] = [
  look('look_lodge_bar',
    'The Mountain Room Bar. Warm, loud, and a beer\ncosts two fifty. The partners are here at night.'),
  look('look_lodge_cafeteria',
    'The back door of the cafeteria. It smells of\ngravy and hot water. The dish pit needs hands.'),
  look('look_lodge_dumpster',
    'The Lodge dumpsters. Tourist breakfasts,\nhalf eaten. The bears know the menu too.'),
  look('look_curry_mountain_shop',
    'The Mountain Shop. Ropes, racks, Friends in\nglass. I look. I do not touch. I cannot afford\nto touch.'),
  look('look_curry_school',
    'The Mountaineering School. Clean ropes, clean\nhelmets, clean students. They need someone to\ncarry the ropes. Someone dirty.'),
  look('look_curry_pizza_deck',
    'The Pizza Deck. At closing time the leftovers\ngo somewhere. Maybe to me.'),
  look('look_curry_showers',
    'Hot showers, two dollars. I have not been\nwarm and clean at the same time since Sweden.'),
  look('look_meadow_el_cap',
    'El Cap. Three thousand feet of granite.\nIt is so big I forget to be cold.\nAlmost.'),
  look('look_meadow_tourists',
    'Tourists with binoculars, looking for the\nlittle climbers. I am a little climber too.\nNobody looks at me.'),
  look('look_meadow_bridge',
    'El Cap Bridge and the Merced. The river is\ncold and full of cans. Five cents each.'),
  look('look_manure_after_six',
    'After Six. Everybody\'s first Valley climb.\nLong, friendly, polished. Like Swan Slab, but\nwith a view.'),
  look('look_manure_nutcracker',
    'Nutcracker. They did it with nuts only, no\npitons. Very clean. Very scary.'),
  look('look_cookie_outer_limits',
    'Outer Limits. A perfect crack, straight up and\nsteep. My hands hurt just looking at it.'),
  look('look_ahwahnee_lounge',
    'The Great Lounge. A fireplace I could stand in,\nand guests who pay more a night than I have\nall season.'),
  look('look_ahwahnee_guests',
    'Guests with matching luggage. They look at my\nshoes. I look at their shoes. We are both sad.'),
  look('look_ahwahnee_royal_arches',
    'Royal Arches, right behind the hotel. Sixteen\npitches and a pendulum. People finish it in\nthe dark. Bring a headlamp.'),
  look('look_column_astroman',
    'Astroman. The East Face of the Column, steep\nand hard, all cracks. Only the strong. Maybe\nnext year. Maybe never.'),
  // Big-wall start points (M3): sending start_wall here uses whatever goal is set at the board.
  look('look_column_south_face',
    'The South Face. Nine pitches, a roof called Kor,\nand Dinner Ledge halfway up. My first real wall,\nif I ever go.'),
  look('look_half_dome_wall',
    'The trail to Half Dome starts here: eight miles,\nthen the Regular Route. Thank God Ledge is up\nthere. I try not to think about it.'),
  look('look_meadow_nose',
    'The Nose. Every dirtbag\'s reason for being here.\nFour days, a King Swing, and a Great Roof with\nmy name maybe on it.'),
  look('look_meadow_zodiac',
    'Zodiac. Overhanging the whole way, they say.\nMy shoulders hurt just reading the topo.'),
  look('look_meadow_sea',
    'Sea of Dreams. Heads and beaks and almost\nnothing solid for seven days. Not this season.\nProbably not any season.'),
];
