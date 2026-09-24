// Single-day crags that build skill (TASK 3.8). M1 has only Swan Slab.
// Skill gain per send shrinks as your skill nears the cap; see climb_crag in contracts 11.

import type { Crag } from './schema';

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
    hours: ['morning', 'afternoon'], // daylight only
  },
];
