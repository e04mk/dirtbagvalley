// All dialogues in one list. The engine finds them by id.

import type { Dialogue } from '../schema';
import { lookDialogues } from './looks';
import { lasseTalk } from '../npcs/lasse';
import { introDialogues } from './intro';
import { touristDialogues } from '../npcs/tourists';

export const dialogues: Dialogue[] = [...lookDialogues, ...introDialogues, lasseTalk, ...touristDialogues];
