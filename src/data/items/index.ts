// All items in one list, so the sim, the engine and the tests can find them by id.

import type { Item } from '../schema';
import { foodItems } from './food';
import { gearItems } from './gear';

export const items: Item[] = [...foodItems, ...gearItems];
