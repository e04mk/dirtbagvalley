// All NPCs in one list, so the engine and the tests can find them by id.

import type { Npc } from '../schema';
import { lasse } from './lasse';
import { touristUs, touristDe } from './tourists';

export const npcs: Npc[] = [lasse, touristUs, touristDe];
