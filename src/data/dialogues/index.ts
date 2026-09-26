// All dialogues in one list. The engine finds them by id.

import type { Dialogue } from '../schema';
import { lookDialogues } from './looks';
import { valleyLookDialogues } from './looksValley';
import { lasseTalk, lasseChatter } from '../npcs/lasse';
import { nigelDialogues } from '../npcs/nigel';
import { skyeDialogues } from '../npcs/skye';
import { staffDialogues } from '../npcs/staff';
import { officialDialogues } from '../npcs/officials';
import { introDialogues } from './intro';
import { touristDialogues } from '../npcs/tourists';
import { deeDialogues } from '../npcs/dee';
import { bigWaltDialogues } from '../npcs/bigWalt';

export const dialogues: Dialogue[] = [
  ...lookDialogues, ...valleyLookDialogues, ...introDialogues,
  lasseTalk, ...lasseChatter, ...touristDialogues, ...nigelDialogues, ...skyeDialogues, ...staffDialogues, ...officialDialogues,
  ...deeDialogues, ...bigWaltDialogues,
];
