// Sets up all game audio once at start-up: manifests, sound on the first key press, the sim's
// event sounds, and the mute key. Other code imports the play functions from the files here.

import { onFirstKey, wasPressed } from '../input';
import { unlockAudio, toggleMute, isMuted, audio } from './audioCore';
import { loadSoundManifests } from './samples';
import { installSoundEvents } from './soundEvents';
import { playTune } from './tunes';
import { recentSounds, lastSound } from './audioLog';
import type { SoundKind } from './audioLog';

export function installAudio(): void {
  loadSoundManifests();
  onFirstKey(unlockAudio);
  installSoundEvents();
  // The first run exists before any listener, so its title tune is asked for here (it waits
  // for the first key press like every other sound).
  playTune('title');
}

// Called once per frame, after the input frame starts, so N works on every screen.
export function handleMuteKey(): void {
  if (wasPressed('mute')) toggleMute();
}

// For window.__dv.view().audio: what QA can check without listening.
export type AudioReport = {
  unlocked: boolean;
  muted: boolean;
  last: Record<SoundKind, string | null>;
  recent: { kind: SoundKind; id: string }[];
};

export function audioReport(): AudioReport {
  return {
    unlocked: audio() !== null,
    muted: isMuted(),
    last: { voice: lastSound('voice'), sfx: lastSound('sfx'), call: lastSound('call'), tune: lastSound('tune') },
    recent: recentSounds(),
  };
}
