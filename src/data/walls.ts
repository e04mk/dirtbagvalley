// The five big walls (TASK 3.9, contracts M3), simplified from their real topos. Pitch counts,
// grades and named features are researched (docs/design/research.md); day/pitch counts are
// compressed to fit a short season. Supplies lines are `count = days x 2` (you and the partner).

import type { Pitch, Requirement, Wall } from './schema';

// --- Shared requirement lines -------------------------------------------------------------

// 1994 practice: each partner brings their own rope, aiders and jumars, so the checklist only
// needs one of each - yours. Your partner's half of the pair is theirs to worry about.
const ropes: Requirement = { label: 'Rope (partner brings one)', item: 'rope', count: 1 };
const basicRack: Requirement[] = [
  { label: 'Small rack', item: 'small_rack', count: 1, rack: true },
  { label: 'Cams', item: 'cams', count: 1, rack: true },
];
const doubleRack: Requirement = { label: 'Doubled aid rack', item: 'double_rack', count: 1, rack: true };
const aiders: Requirement = { label: 'Your aiders', item: 'aiders', count: 1 };
const ascenders: Requirement = { label: 'Your ascenders', item: 'ascenders', count: 1 };
const haulBagOrPack: Requirement = {
  label: 'Haul bag or backpack',
  anyOf: [
    { label: 'Haul bag', item: 'haul_bag', count: 1 },
    { label: 'Backpack', item: 'backpack', count: 1 },
  ],
};
const haulBag: Requirement = { label: 'Haul bag', item: 'haul_bag', count: 1 };
const portaledge: Requirement = { label: 'Portaledge', item: 'portaledge', count: 1 };
const partnerNeed: Requirement = { label: 'Partner', partner: true };

// Food and water: one wall_food and one water_jug per person per day (contracts M3).
function supplies(days: number): Requirement[] {
  const count = days * 2;
  return [
    { label: `Food for ${days} days`, item: 'wall_food', count },
    { label: `Water for ${days} days`, item: 'water_jug', count },
  ];
}

// --- Pitch helpers --------------------------------------------------------------------------

function pitch(
  n: number, grade: string, difficulty: number, ledge: Pitch['ledge'],
  note?: string, cruxParams?: Pitch['cruxParams'],
): Pitch {
  return { n, grade, crux: cruxParams !== undefined, difficulty, ledge, note, cruxParams };
}

// --- Washington Column: South Face (5.8 C1, 2 days) -----------------------------------------
// The Valley's classic first wall: nine pitches from the base gully to the summit block, with
// the famous Kor Roof low down and Dinner Ledge as the one bivy.

const columnPitches: Pitch[] = [
  pitch(1, '5.6', 30, 'none', 'Up the corner from the base gully.'),
  pitch(2, '5.6 C1', 48, 'small', 'The Kor Roof: an awkward aid squeeze past the ceiling.', { moves: 9, pumpRate: 0.07, gearSpacing: 3 }),
  pitch(3, '5.7', 34, 'none'),
  pitch(4, '5.6', 32, 'bivy', 'Dinner Ledge: flat, wide, and crowded on a busy weekend.'),
  pitch(5, '5.8', 38, 'none', 'Day two begins above Dinner Ledge.'),
  pitch(6, '5.7 C1', 40, 'small'),
  pitch(7, '5.7', 36, 'none'),
  pitch(8, '5.8 C1', 50, 'small', 'The headwall: steep and sustained to the top.', { moves: 10, pumpRate: 0.08, gearSpacing: 3 }),
  pitch(9, '5.8', 38, 'none', 'Easy climbing to the summit block.'),
];

// --- Half Dome: Regular Northwest Face (5.9 C1, 2 days) --------------------------------------
// The approach alone is an 8-mile, 4,800-foot slog up the Mist Trail and the sub-dome stairs.
// Robbins Traverse and the Zig-Zags are the free crux pitches; Big Sandy Ledge is the classic
// two-day bivy; Thank God Ledge is the famous, unnerving traverse near the top.

const halfDomePitches: Pitch[] = [
  pitch(1, '5.8', 44, 'none', 'Up the apron below the Robbins Traverse.'),
  pitch(2, '5.9 C1', 60, 'small', 'The Robbins Traverse: thin feet, thinner gear.', { moves: 11, pumpRate: 0.09, gearSpacing: 3 }),
  pitch(3, '5.8', 46, 'none', 'Zig-Zag One.'),
  pitch(4, '5.9', 62, 'small', 'Zig-Zag Two: the second, harder corner.', { moves: 12, pumpRate: 0.1, gearSpacing: 3 }),
  pitch(5, '5.7', 42, 'none'),
  pitch(6, '5.8', 46, 'bivy', 'Big Sandy Ledge: the two-day party\'s bivy.'),
  pitch(7, '5.8', 48, 'none', 'Day two begins above Big Sandy.'),
  pitch(8, '5.9 C1', 58, 'small'),
  pitch(9, '5.4', 40, 'small', 'Thank God Ledge: a knife-edge traverse. Do not look down.'),
  pitch(10, '5.8 C1', 56, 'none'),
  pitch(11, '5.9 C1', 65, 'small', 'The headwall, steep to the visor.', { moves: 13, pumpRate: 0.1, gearSpacing: 4 }),
  pitch(12, '5.7', 44, 'none', 'Easy slabs to the summit.'),
];

// --- El Capitan: The Nose (5.9 C2, 4 days) ---------------------------------------------------
// The most famous wall in the world. The Stovelegs, the King Swing pendulum, the Great Roof
// (the crux pitch, hard aid under a huge ceiling) and Changing Corners near the top.

const nosePitches: Pitch[] = [
  pitch(1, '5.7', 55, 'none', 'Up from the base, past Sickle Ledge.'),
  pitch(2, '5.8', 58, 'none'),
  pitch(3, '5.7 C1', 60, 'none'),
  pitch(4, '5.6', 56, 'bivy', 'Sickle Ledge: a common first-night stop.'),
  pitch(5, '5.9 C1', 70, 'small', 'The Stovelegs: four wide, strenuous cracks.', { moves: 14, pumpRate: 0.11, gearSpacing: 4 }),
  pitch(6, '5.8', 62, 'none'),
  pitch(7, '5.7', 60, 'none'),
  pitch(8, '5.8 C1', 64, 'none'),
  pitch(9, '5.6 C1', 66, 'small', 'The King Swing: a huge pendulum to the next system.', { moves: 8, pumpRate: 0.09, gearSpacing: 5 }),
  pitch(10, '5.7', 62, 'bivy', 'El Cap Tower: Camp IV, ironically not Camp 4.'),
  pitch(11, '5.8', 64, 'none', 'Day three begins above Camp IV.'),
  pitch(12, '5.7 C1', 66, 'none'),
  pitch(13, '5.6', 60, 'none'),
  pitch(14, '5.8 C2', 78, 'small', 'The Great Roof: hard aid out a huge ceiling.', { moves: 16, pumpRate: 0.13, gearSpacing: 5 }),
  pitch(15, '5.7', 64, 'none'),
  pitch(16, '5.6 C1', 66, 'bivy', 'Camp VI: a cramped ledge, close to the top now.'),
  pitch(17, '5.7', 66, 'none', 'Day four, the summit push.'),
  pitch(18, '5.9 C2', 82, 'small', 'Changing Corners: a tenuous, technical aid traverse.', { moves: 15, pumpRate: 0.14, gearSpacing: 5 }),
  pitch(19, '5.8', 68, 'none'),
  pitch(20, '5.7', 64, 'none', 'Easy climbing to the top and the tree.'),
];

// --- El Capitan: Zodiac (C3, overhanging, 5 days) ---------------------------------------------
// A steep, sustained nailing route up El Cap's right side. The Cyrillic Corner is a hard
// aid corner low down; the Nipple is a bolt ladder up a loose-looking pillar; the headwall
// overhangs the whole final day.

const zodiacPitches: Pitch[] = [
  pitch(1, '5.9 C1', 68, 'none', 'Up the initial corners.'),
  pitch(2, '5.7 C2', 72, 'none'),
  pitch(3, '5.8 C1', 74, 'bivy', 'A hanging bivy on gear, first night out.'),
  pitch(4, '5.6 C2', 74, 'none', 'Day two begins.'),
  pitch(5, '5.7 C1', 76, 'none'),
  pitch(6, '5.6 C3', 88, 'small', 'The Cyrillic Corner: sustained, technical nailing.', { moves: 16, pumpRate: 0.13, gearSpacing: 5 }),
  pitch(7, '5.7 C2', 78, 'bivy', 'A ledge below the black, water-streaked wall.'),
  pitch(8, '5.6 C2', 78, 'none', 'Day three begins.'),
  pitch(9, '5.7 C1', 80, 'none'),
  pitch(10, '5.6 C3', 90, 'small', 'The Nipple: a bolt ladder up a loose pillar.', { moves: 17, pumpRate: 0.14, gearSpacing: 5 }),
  pitch(11, '5.7 C2', 80, 'bivy', 'Peanut Ledge, just wide enough for two.'),
  pitch(12, '5.6 C2', 82, 'none', 'Day four: onto the headwall.'),
  pitch(13, '5.7 C3', 90, 'small', 'The overhanging headwall, in space the whole pitch.', { moves: 18, pumpRate: 0.15, gearSpacing: 5 }),
  pitch(14, '5.6 C2', 82, 'bivy', 'A last hanging camp below the summit slabs.'),
  pitch(15, '5.7 C1', 78, 'none', 'Day five, the summit push.'),
  pitch(16, '5.6', 70, 'none', 'The White Circle and easy slabs to the top.'),
];

// --- El Capitan: Sea of Dreams (A4, 7 days) ----------------------------------------------------
// One of El Cap's most serious aid routes: thin, insecure copperheads and beaks over long
// stretches with little solid gear. A top-tier partner only.

const seaPitches: Pitch[] = [
  pitch(1, '5.9 C2', 80, 'none', 'Up the opening corner system.'),
  pitch(2, '5.7 A2', 82, 'none'),
  pitch(3, '5.6 A3', 86, 'bivy', 'A hanging camp, first night on the Sea.'),
  pitch(4, '5.7 A2', 84, 'none', 'Day two.'),
  pitch(5, '5.6 A3', 92, 'small', 'A long hook traverse over blank rock.', { moves: 18, pumpRate: 0.14, gearSpacing: 6 }),
  pitch(6, '5.7 A3', 86, 'bivy', 'Another hanging camp below the headwall proper.'),
  pitch(7, '5.6 A3', 88, 'none', 'Day three.'),
  pitch(8, '5.7 A3', 90, 'none'),
  pitch(9, '5.6 A4', 96, 'small', 'A tied-off beak seam, tenuous for a full lead.', { moves: 20, pumpRate: 0.15, gearSpacing: 6 }),
  pitch(10, '5.7 A3', 90, 'bivy', 'Day four ends on slings and a hammock.'),
  pitch(11, '5.6 A3', 90, 'none', 'Day five.'),
  pitch(12, '5.7 A3', 92, 'none'),
  pitch(13, '5.6 A4', 96, 'small', 'A long copperhead traverse, one bad piece at a time.', { moves: 19, pumpRate: 0.15, gearSpacing: 6 }),
  pitch(14, '5.7 A3', 92, 'bivy', 'Day five bivy, high on the face now.'),
  pitch(15, '5.6 A3', 90, 'none', 'Day six.'),
  pitch(16, '5.7 A3', 92, 'none'),
  pitch(17, '5.6 A3', 90, 'bivy', 'A last ledge before the final push.'),
  pitch(18, '5.7 A4', 98, 'small', 'A rivet ladder up the blank final headwall.', { moves: 20, pumpRate: 0.16, gearSpacing: 6 }),
  pitch(19, '5.8', 88, 'none', 'Day seven, nearly there.'),
  pitch(20, '5.7', 82, 'none', 'Easy climbing to the summit slabs.'),
];

export const walls: Wall[] = [
  {
    id: 'column',
    name: 'Washington Column: South Face',
    grade: '5.8 C1',
    days: 2,
    minSkill: 40,
    multiplier: 1,
    startLocation: 'washington_column',
    approachPhases: 0,
    needs: [ropes, ...basicRack, aiders, ascenders, haulBagOrPack, partnerNeed, ...supplies(2)],
    pitches: columnPitches,
    summitText: 'wall_column_summit',
    bailText: 'wall_column_bail',
  },
  {
    id: 'half_dome',
    name: 'Half Dome: Regular NW Face',
    grade: '5.9 C1',
    days: 2,
    minSkill: 55,
    multiplier: 2,
    startLocation: 'curry_village',
    approachPhases: 1,
    approachWater: 2,
    needs: [
      ropes, ...basicRack, aiders, ascenders, haulBagOrPack, partnerNeed,
      { label: 'Sleeping bag', item: 'sleeping_bag', count: 1 },
      { label: 'Headlamp', item: 'headlamp', count: 1 },
      { label: 'Water: approach + 2 days', item: 'water_jug', count: 6 },
      { label: 'Energy for day one', item: 'granola_bar', count: 2 },
      ...supplies(2),
    ],
    pitches: halfDomePitches,
    summitText: 'wall_half_dome_summit',
    bailText: 'wall_half_dome_bail',
  },
  {
    id: 'nose',
    name: 'El Capitan: The Nose',
    grade: '5.9 C2',
    days: 4,
    minSkill: 70,
    multiplier: 3,
    startLocation: 'el_cap_meadow',
    approachPhases: 0,
    needs: [ropes, doubleRack, aiders, ascenders, haulBag, partnerNeed, ...supplies(4)],
    pitches: nosePitches,
    summitText: 'wall_nose_summit',
    bailText: 'wall_nose_bail',
  },
  {
    id: 'zodiac',
    name: 'El Capitan: Zodiac',
    grade: 'C3',
    days: 5,
    minSkill: 80,
    multiplier: 4,
    startLocation: 'el_cap_meadow',
    approachPhases: 0,
    needs: [
      ropes, doubleRack, aiders, ascenders, haulBag, partnerNeed, portaledge,
      { label: 'Hooks', item: 'hooks', count: 1 },
      { label: 'Copperheads', item: 'copperheads', count: 1 },
      ...supplies(5),
    ],
    pitches: zodiacPitches,
    summitText: 'wall_zodiac_summit',
    bailText: 'wall_zodiac_bail',
  },
  {
    id: 'sea',
    name: 'El Capitan: Sea of Dreams',
    grade: 'A4',
    days: 7,
    minSkill: 85, // the crag cap itself (Astroman) - only a player who maxes the hardest crag gets here
    multiplier: 6,
    startLocation: 'el_cap_meadow',
    approachPhases: 0,
    topPartnerOnly: true,
    needs: [
      ropes, doubleRack, aiders, ascenders, haulBag, partnerNeed, portaledge,
      { label: 'Beaks', item: 'beaks', count: 1 },
      { label: 'Rivet hangers', item: 'rivet_hangers', count: 1 },
      { label: 'Storm fly', item: 'storm_fly', count: 1 },
      ...supplies(7),
    ],
    pitches: seaPitches,
    summitText: 'wall_sea_summit',
    bailText: 'wall_sea_bail',
  },
];
