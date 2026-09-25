// Single-day crags that build skill (TASK 3.8). Skill gain per send shrinks as your skill nears
// the cap; see climb_crag in contracts 11. `route` places the climbing animation (contracts 15).

import type { Crag, Requirement } from './schema';

// What every roped crag needs; the rack comes on top.
const ropedBasics: Requirement[] = [
  { label: 'Climbing shoes', item: 'climbing_shoes', count: 1 },
  { label: 'Harness', item: 'harness', count: 1 },
  { label: 'Rope', item: 'rope', count: 1 },
  { label: 'Belay device', item: 'belay_device', count: 1 },
];
// Rack lines: a partner who brings a rack covers them (contracts 16).
const smallRack: Requirement = { label: 'Small rack', item: 'small_rack', count: 1, rack: true };
const cams: Requirement = { label: 'Cams', item: 'cams', count: 1, rack: true };

const daylight: Crag['hours'] = ['morning', 'afternoon'];

export const crags: Crag[] = [
  {
    id: 'swan_slab',
    name: 'Swan Slab',
    locationId: 'swan_slab',
    grade: '5.4-5.7 TR',
    needs: [{ label: 'Climbing shoes', item: 'climbing_shoes', count: 1 }],
    skillCap: 20,
    bootyChance: 0.12, // crowded with beginners, who drop things
    booty: ['carabiner', 'stopper'],
    phaseCost: 1,
    hours: daylight,
    route: { x: 128, topY: 24 },
  },
  {
    // The classic first Valley lead: a long, friendly 5.7 up the Manure Pile.
    id: 'after_six',
    name: 'After Six',
    locationId: 'manure_pile',
    grade: '5.7',
    // A partner for the day can bring the rack instead (contracts 16).
    needs: [
      ...ropedBasics,
      { label: 'Small rack or a partner', anyOf: [smallRack, { label: 'Partner', partner: true }] },
    ],
    minSkill: 10,
    skillCap: 35,
    bootyChance: 0.15,
    booty: ['carabiner', 'stopper'],
    phaseCost: 1,
    hours: daylight,
    route: { x: 104, topY: 26 },
  },
  {
    // Harder and famous: the first route in the Valley done on nuts alone.
    id: 'nutcracker',
    name: 'Nutcracker',
    locationId: 'manure_pile',
    grade: '5.8',
    needs: [...ropedBasics, smallRack],
    minSkill: 25,
    skillCap: 55,
    bootyChance: 0.15,
    booty: ['carabiner', 'stopper'],
    phaseCost: 1,
    hours: daylight,
    route: { x: 214, topY: 22 },
  },
  {
    // A steep, perfect hand crack at Cookie Cliff, down the Merced gorge.
    id: 'outer_limits',
    name: 'Outer Limits',
    locationId: 'cookie_cliff',
    grade: '5.10c',
    needs: [...ropedBasics, smallRack, cams],
    minSkill: 45,
    skillCap: 70,
    bootyChance: 0.1,
    booty: ['carabiner', 'stopper'],
    phaseCost: 1,
    hours: daylight,
    route: { x: 158, topY: 20 },
  },
  {
    // Sixteen pitches up the arches behind the Ahwahnee, with a pendulum. Long days end in the
    // dark, so it needs a headlamp and takes two phases.
    id: 'royal_arches',
    name: 'Royal Arches',
    locationId: 'ahwahnee',
    grade: '5.7 A0',
    needs: [...ropedBasics, smallRack, { label: 'Headlamp', item: 'headlamp', count: 1 }],
    minSkill: 30,
    skillCap: 50,
    bootyChance: 0.15,
    booty: ['carabiner', 'stopper'],
    phaseCost: 2,
    hours: daylight,
    route: { x: 250, topY: 12 },
  },
  {
    // The Valley's great free climb up the Washington Column: steep cracks, all day, 5.11c.
    id: 'astroman',
    name: 'Astroman',
    locationId: 'washington_column',
    grade: '5.11c',
    needs: [...ropedBasics, smallRack, cams],
    minSkill: 60,
    skillCap: 85,
    bootyChance: 0.2,
    booty: ['carabiner', 'stopper'],
    phaseCost: 2,
    hours: daylight,
    route: { x: 160, topY: 10 },
  },
];
