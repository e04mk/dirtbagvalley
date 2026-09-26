// Interface and action sounds. Plays the artist's WAV from public/assets/sfx/ when there is one,
// and otherwise a tiny square-wave stand-in (the demo's blip and jump) so the game never goes dumb.

import { audio, masterOut, positionalOut, envelope } from './audioCore';
import { playSample } from './samples';
import { logSound } from './audioLog';

type Beep = { wave: OscillatorType; fromHz: number; toHz: number; seconds: number; peak: number };

// Stand-ins for the most common sounds; other ids are simply silent until the WAV exists.
const STAND_INS: Record<string, Beep> = {
  menu_move: { wave: 'square', fromHz: 1320, toHz: 1320, seconds: 0.05, peak: 0.08 },
  menu_select: { wave: 'square', fromHz: 880, toHz: 1760, seconds: 0.08, peak: 0.08 },
  menu_back: { wave: 'square', fromHz: 660, toHz: 330, seconds: 0.08, peak: 0.08 },
  error: { wave: 'square', fromHz: 220, toHz: 180, seconds: 0.15, peak: 0.08 },
  jump: { wave: 'square', fromHz: 300, toHz: 700, seconds: 0.25, peak: 0.08 },
  land: { wave: 'triangle', fromHz: 160, toHz: 60, seconds: 0.1, peak: 0.3 },
  can_clink: { wave: 'square', fromHz: 1400, toHz: 2100, seconds: 0.12, peak: 0.07 },
  buy: { wave: 'square', fromHz: 1400, toHz: 2100, seconds: 0.12, peak: 0.07 },
  eat: { wave: 'triangle', fromHz: 300, toHz: 200, seconds: 0.12, peak: 0.2 },
  fall: { wave: 'square', fromHz: 900, toHz: 120, seconds: 0.6, peak: 0.08 },
};

function playStandIn(beep: Beep, dx: number | null): void {
  const context = audio();
  const master = masterOut();
  if (!context || !master) return;
  const out = dx === null ? master : positionalOut(dx);
  if (!out) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = beep.wave;
  osc.frequency.setValueAtTime(beep.fromHz, now);
  if (beep.toHz !== beep.fromHz) osc.frequency.exponentialRampToValueAtTime(beep.toHz, now + beep.seconds);
  envelope(gain, now, 0.005, beep.peak, beep.seconds);
  osc.connect(gain);
  gain.connect(out);
  osc.start(now);
  osc.stop(now + beep.seconds + 0.05);
}

// dx: pixels from the listener for sounds in the world (a jump), or null for interface sounds.
export function playSfx(id: string, dx: number | null = null, volume = 1): void {
  logSound('sfx', id);
  if (playSample('sfx', id, dx, volume)) return;
  const beep = STAND_INS[id];
  if (beep) playStandIn(beep, dx);
}

// Footsteps are quiet and never closer together than this, even when running.
const FOOTSTEP_VOLUME = 0.25;
const FOOTSTEP_GAP_MS = 180;
let lastFootstepMs = 0;

export function playFootstep(): void {
  const now = performance.now();
  if (now - lastFootstepMs < FOOTSTEP_GAP_MS) return;
  lastFootstepMs = now;
  playSfx('footstep', null, FOOTSTEP_VOLUME);
}
