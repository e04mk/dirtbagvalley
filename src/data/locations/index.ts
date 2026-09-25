// All walkable locations in one list.

import type { Location } from '../schema';
import { camp4 } from './camp4';
import { swanSlab } from './swanSlab';
import { yosemiteVillage } from './yosemiteVillage';
import { yosemiteLodge } from './yosemiteLodge';
import { curryVillage } from './curryVillage';
import { elCapMeadow } from './elCapMeadow';
import { manurePile, cookieCliff } from './crags';
import { ahwahnee, washingtonColumn } from './ahwahnee';

export const locations: Location[] = [
  camp4, swanSlab, yosemiteVillage, yosemiteLodge, curryVillage, elCapMeadow, manurePile, cookieCliff,
  ahwahnee, washingtonColumn,
];
