// Ambient exchanges between two NPCs, played as alternating speech bubbles when you stand
// near both (contracts 15). Lines stay bark-sized (≤ 30 characters); `say` carries the accent.

import type { Conversation } from './schema';

export const conversations: Conversation[] = [
  {
    id: 'conv_tourists_half_dome',
    locationId: 'swan_slab', a: 'tourist_us', b: 'tourist_de',
    lines: [
      { by: 'a', text: 'Say, is that Half Dome?', say: 'Say, is that Half Dome?' },
      { by: 'b', text: 'No. Zis is a slab.', say: 'Noh. Siss iss a slabb.' },
      { by: 'a', text: "Well, it's half of something.", say: "Well, it's half of something." },
    ],
  },
  {
    id: 'conv_tourists_bears',
    locationId: 'swan_slab', a: 'tourist_us', b: 'tourist_de',
    lines: [
      { by: 'a', text: 'Seen any bears?', say: 'Seen any bears?' },
      { by: 'b', text: 'Only ze Americans.', say: 'Ohnli se Amerikans.' },
      { by: 'a', text: 'Ha! ...Hey, wait.', say: 'Ha! ...Hey, wait.' },
    ],
  },
  {
    id: 'conv_lasse_nigel_brew',
    locationId: 'camp4', a: 'lasse', b: 'nigel',
    lines: [
      { by: 'b', text: 'Fancy a brew, Lasse?', say: 'Fancy a brew, Lasse?' },
      { by: 'a', text: 'Coffee. Always coffee.', say: 'Kåffi. Ållvejs kåffi.' },
      { by: 'b', text: 'Heathen.', say: 'Heathen.' },
    ],
  },
  {
    id: 'conv_lasse_nigel_cold',
    locationId: 'camp4', a: 'lasse', b: 'nigel',
    lines: [
      { by: 'a', text: 'Yesus, it is cold.', say: 'Jeesus, itt is kåld.' },
      { by: 'b', text: 'Call this cold? Try Wales.', say: 'Call this cold? Try Wales.' },
      { by: 'a', text: 'Try Kiruna.', say: 'Traj Kiruna.' },
    ],
  },
  {
    id: 'conv_lasse_skye_ikea',
    locationId: 'camp4', a: 'lasse', b: 'skye',
    lines: [
      { by: 'b', text: 'Lasse, is IKEA, like, a vibe?', say: 'Lasse, is IKEA, like, a vibe?' },
      { by: 'a', text: 'It is a store.', say: 'Itt is a ståår.' },
      { by: 'b', text: 'Whoa. Deep.', say: 'Whoaaa. Deep.' },
    ],
  },
  {
    id: 'conv_lasse_skye_fika',
    locationId: 'camp4', a: 'lasse', b: 'skye',
    lines: [
      { by: 'a', text: 'Skye. Fika?', say: 'Skaj. Fiika?' },
      { by: 'b', text: 'Is that, like, legal?', say: 'Is that, like, legal?' },
      { by: 'a', text: 'In Sweden it is the law.', say: 'Inn Sveden itt is de lå.' },
    ],
  },
  {
    id: 'conv_bar_tab',
    locationId: 'yosemite_lodge', a: 'nigel', b: 'bartender',
    lines: [
      { by: 'a', text: 'Put it on me tab, love.', say: 'Put it on me tab, love.' },
      { by: 'b', text: "You don't have a tab.", say: "You don't have a tab." },
      { by: 'a', text: 'Start one, then.', say: 'Start one, then.' },
      { by: 'b', text: 'Nice try, Nigel.', say: 'Nice try, Nigel.' },
    ],
  },
  {
    id: 'conv_bar_nose',
    locationId: 'yosemite_lodge', a: 'nigel', b: 'bartender',
    lines: [
      { by: 'b', text: 'Leaving for the Nose yet?', say: 'Leaving for the Nose yet?' },
      { by: 'a', text: 'Tomorrow. Definitely.', say: 'Tomorrow. Definitely.' },
      { by: 'b', text: 'You said that in July.', say: 'You said that in July.' },
    ],
  },
  {
    id: 'conv_ranger_lasse',
    locationId: 'camp4', a: 'ranger', b: 'lasse',
    lines: [
      { by: 'a', text: 'Receipt, sir?', say: 'Receipt, sir?' },
      { by: 'b', text: 'It is in my other tent.', say: 'Itt is inn maj adder tent.' },
      { by: 'a', text: 'You have one tent.', say: 'You have one tent.' },
      { by: 'b', text: 'Yes. It is very sad.', say: 'Jes. Itt is verri sadd.' },
    ],
  },
  {
    id: 'conv_ranger_nigel',
    locationId: 'camp4', a: 'ranger', b: 'nigel',
    lines: [
      { by: 'a', text: 'Is that an open container?', say: 'Is that an open container?' },
      { by: 'b', text: "It's tea, officer.", say: "It's tea, officer." },
      { by: 'a', text: 'It foams.', say: 'It foams.' },
      { by: 'b', text: 'Strong tea.', say: 'Strong tea.' },
    ],
  },
  {
    id: 'conv_yosar_skye',
    locationId: 'camp4', a: 'yosar_captain', b: 'skye',
    lines: [
      { by: 'a', text: 'Skye, where are your shoes?', say: 'Skye, where are your shoes?' },
      { by: 'b', text: 'Like, spiritually?', say: 'Like... spiritually?' },
      { by: 'a', text: 'On the Column. Again.', say: 'On the Column. Again.' },
    ],
  },
  {
    id: 'conv_walt_dee_haulbag',
    locationId: 'camp4', a: 'big_walt', b: 'dee',
    lines: [
      { by: 'a', text: 'Dee. Still no haul bag?', say: 'Dee. Still no haul bag?' },
      { by: 'b', text: 'Haul bags are for quitters.', say: 'Haul bags are for quitters.' },
      { by: 'a', text: 'Forty trips say otherwise.', say: 'Forty trips say otherwise.' },
      { by: 'b', text: "Someday I'll do Nose in a day.", say: "Someday I'll do Nose in a day." },
    ],
  },
  {
    id: 'conv_walt_ranger_fee',
    locationId: 'camp4', a: 'big_walt', b: 'ranger',
    lines: [
      { by: 'b', text: 'Walt. Paid your three bucks?', say: 'Walt. Paid your three bucks?' },
      { by: 'a', text: 'Every week for forty years.', say: 'Every week for forty years.' },
      { by: 'b', text: 'Sweep tonight. Hide your beer.', say: 'Sweep tonight. Hide your beer.' },
      { by: 'a', text: "Beer's in the pig. Good luck.", say: "Beer's in the pig. Good luck." },
    ],
  },
  {
    id: 'conv_dee_tourist_stonemasters',
    locationId: 'swan_slab', a: 'dee', b: 'tourist_us',
    lines: [
      { by: 'b', text: 'Did a guy free-solo this once?', say: 'Did a guy free-solo this once?' },
      { by: 'a', text: "That's the rumor. Maybe true.", say: "That's the rumor. Maybe true." },
      { by: 'b', text: 'In tennis shoes?', say: 'In tennis shoes?' },
      { by: 'a', text: 'Dirtbags exaggerate. A lot.', say: 'Dirtbags exaggerate. A lot.' },
    ],
  },
  {
    id: 'conv_lodge_nigel_bartender_loot',
    locationId: 'yosemite_lodge', a: 'nigel', b: 'bartender',
    lines: [
      { by: 'a', text: 'Found a cam stuck in a crack.', say: 'Found a cam stuck in a crack.' },
      { by: 'b', text: 'Whose was it?', say: 'Whose was it?' },
      { by: 'a', text: 'Mine now. Finders keepers.', say: 'Mine now. Finders keepers.' },
      { by: 'b', text: 'You climbers and your loot.', say: 'You climbers and your loot.' },
    ],
  },
  {
    id: 'conv_yosar_skye_sweep',
    locationId: 'camp4', a: 'yosar_captain', b: 'skye',
    lines: [
      { by: 'a', text: 'Rangers sweep tonight, Skye.', say: 'Rangers sweep tonight, Skye.' },
      { by: 'b', text: 'Whoa. Bad vibes.', say: 'Whoa. Bad vibes.' },
      { by: 'a', text: 'Hide the dumpster loot.', say: 'Hide the dumpster loot.' },
      { by: 'b', text: "It's, like, recycled food.", say: "It's, like, recycled food." },
    ],
  },
  {
    id: 'conv_ranger_skye_cement',
    locationId: 'camp4', a: 'ranger', b: 'skye',
    lines: [
      { by: 'a', text: 'Sierra cement up top today.', say: 'Sierra cement up top today.' },
      { by: 'b', text: 'Whoa. Is that, like, bad?', say: 'Whoa. Is that, like, bad?' },
      { by: 'a', text: 'Boot-eating snow. Stay low.', say: 'Boot-eating snow. Stay low.' },
      { by: 'b', text: 'Totally staying low, dude.', say: 'Totally staying low, dude.' },
    ],
  },
];
