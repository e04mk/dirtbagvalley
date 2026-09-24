// Who speaks with which Piper voice. Casting is provisional (TASK 3.13), so it all lives here
// and one edit changes a character's voice everywhere. Values come from style-demo-voices.py.

import type { Voice } from './schema';

export const voices: Voice[] = [
  // The player: a Swede, man or woman depending on the run.
  { id: 'player_m', piper: 'sv_SE-nst-medium', lengthScale: 1.0, pitch: 0.97 },
  { id: 'player_f', piper: 'sv_SE-lisa-medium', lengthScale: 1.0, pitch: 1.0 },
  // Lasse from Göteborg: a bit quicker and higher than the male player, so they sound different.
  { id: 'lasse', piper: 'sv_SE-nst-medium', lengthScale: 0.92, pitch: 1.07 },
  // Tourists: an American dad (a touch lower) and a German with a slow, careful English.
  { id: 'tourist_us', piper: 'en_US-joe-medium', lengthScale: 1.0, pitch: 0.94 },
  { id: 'tourist_de', piper: 'de_DE-thorsten-medium', lengthScale: 1.05, pitch: 1.0 },
];

// Dialogue nodes use the speaker 'player'; this picks the voice for the run's gender.
export function playerVoiceId(gender: 'm' | 'f'): string {
  return gender === 'm' ? 'player_m' : 'player_f';
}
