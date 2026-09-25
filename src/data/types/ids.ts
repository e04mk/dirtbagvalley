// Id aliases and the sim's Condition/Effect vocabulary, shared by every data type.
// Ids are plain snake_case strings; the aliases only say what kind of id is expected.

import type { Condition, Effect, Phase } from '../../sim/effects';
import type { EndCause } from '../../sim/types';

export type { Condition, Effect, Phase, EndCause };

export type LocationId = string;
export type ItemId = string;
export type NpcId = string;
export type DialogueId = string;
export type VoiceId = string;
export type GfxId = string; // e.g. 'bg_camp4_0', 'npc_lasse', 'icon_top_ramen'
export type SfxId = string;
