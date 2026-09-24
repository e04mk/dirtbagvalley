// All interface text: key hints, location names, verbs and phase names.
// Scenes look strings up here by key; nothing player-facing is hard-coded in src/scenes.

import type { Strings } from './schema';

export const strings: Strings = {
  // Location names (also used by the location data and the map)
  'loc.camp4': 'Camp 4',
  'loc.swan_slab': 'Swan Slab',

  // Status bar key hints. The font draws ← → ↑ ↓ as single glyphs.
  'hint.walk': '[←→] Walk  [Space] Jump  [H] Help',
  'hint.interact': '[E] {name}',
  'hint.pack': '[I] Pack',
  'hint.map': '[M] Map',
  'hint.go_in': '[↑] {name}',
  'hint.down_to_camp': '[↓] Your camp',
  'hint.up_from_camp': '[↑] Back to Camp 4',
  'hint.menu': '[↑↓] Choose  [E] Do it  [Esc] Back',
  'hint.dialogue_next': '[E] Next',
  'hint.dialogue_choice': '[1-4] or [↑↓][E] Choose',
  'hint.pause': '[Esc] Resume  [H] Help',

  // Context menu verbs (the label on each action overrides these when present)
  'verb.look': 'Look',
  'verb.take': 'Take',
  'verb.use': 'Use',
  'verb.talk': 'Talk',
  'verb.give': 'Give',
  'verb.buy': 'Buy',
  'verb.climb': 'Climb',
  'verb.dive': 'Dive',
  'verb.sleep': 'Sleep',

  // Day clock
  'phase.morning': 'Morning',
  'phase.afternoon': 'Afternoon',
  'phase.evening': 'Evening',
  'phase.night': 'Night',
  'clock.day': 'Day {n}',
  'clock.date': 'Sep {d}, 1994',

  // Money is stored in cents; the engine formats it with this.
  'money.format': '${dollars}.{cents}',

  // Pause and help
  'pause.title': 'Paused',
  'help.title': 'How to be a dirtbag',
  'help.goal': 'Pick a wall at the bulletin board. Get the skill,\ngear, food, water and partner it needs. Climb it\nbefore the snow comes on Day 30.',
  'help.keys': '←→ walk  Shift run  Space jump  E do things\n↑ go in  ↓ your camp  I pack  M map  Esc pause',
};
