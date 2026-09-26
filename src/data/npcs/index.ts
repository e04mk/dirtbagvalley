// All NPCs in one list, so the engine and the tests can find them by id.

import type { Npc } from '../schema';
import { lasse } from './lasse';
import { touristUs, touristDe } from './tourists';
import { nigel } from './nigel';
import { skye } from './skye';
import { bartender, shopClerk } from './staff';
import { ranger, security, yosarCaptain } from './officials';
import { dee } from './dee';
import { bigWalt } from './bigWalt';

export const npcs: Npc[] = [
  lasse, touristUs, touristDe, nigel, skye, bartender, shopClerk, ranger, security, yosarCaptain, dee, bigWalt,
];
