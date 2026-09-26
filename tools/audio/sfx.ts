// Builds every short sound effect (TASK 3.13, contracts "Graphics and audio") into
// public/assets/sfx/<id>.wav + manifest.json. Each recipe below is a small offline synth
// patch (see synth.ts), several of them ported straight from the approved style-demo.html's
// live WebAudio SFX so the feel matches (jump, footstep/land, menu blips).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  oscillator, noise, lowpass, bandpass, applyEnvelope, gain, mix, place, concat,
  normalizePeak, loopable, type Wave,
} from './synth';
import { encodeWav, SAMPLE_RATE } from './wav';

export const SFX_DIR = 'public/assets/sfx';

function sweepExp(fromHz: number, toHz: number, durationSec: number): (t: number) => number {
  return (t) => fromHz * Math.pow(toHz / fromHz, Math.min(t, durationSec) / durationSec);
}

function sweepLinear(fromHz: number, toHz: number, durationSec: number): (t: number) => number {
  return (t) => fromHz + (toHz - fromHz) * Math.min(t, durationSec) / durationSec;
}

/** One tone: an oscillator shaped by the style demo's exponential attack/decay envelope. */
function tone(wave: Wave, freq: number | ((t: number) => number), attack: number, decay: number, level: number): Float32Array {
  const dur = attack + decay;
  return gain(applyEnvelope(oscillator(wave, freq, dur), attack, decay), level);
}

// `seed` gives each call site its own noise, so two bursts with the same duration don't come
// out as the exact same buzz once filtered (noise() defaults to seed 1 otherwise).
function noiseBurst(bandLow: number, bandHigh: number, attack: number, decay: number, level: number, seed = 1): Float32Array {
  const dur = attack + decay;
  return gain(applyEnvelope(bandpass(noise(dur, seed), bandLow, bandHigh), attack, decay), level);
}

/** Plays a short run of notes back to back (menu blips, arpeggios). Each note is [freq, seconds]. */
function arpeggio(wave: Wave, notes: [number, number][], attack: number, decay: number, level: number): Float32Array {
  return concat(...notes.map(([freq, dur]) => tone(wave, freq, Math.min(attack, dur * 0.4), Math.max(decay, dur - attack), level)));
}

type Recipe = { build: () => Float32Array; loop?: boolean };

const recipes: Record<string, Recipe> = {
  // Footsteps: a short, low noise thump, close to the demo's sfxLand but quieter and tighter.
  footstep: { build: () => noiseBurst(80, 500, 0.002, 0.05, 0.5, 1) },

  // Landing from a jump: a duller, heavier thump than a footstep (ported from the style demo's sfxLand).
  land: { build: () => gain(applyEnvelope(lowpass(noise(0.16, 2), 220), 0.003, 0.12), 0.55) },

  // Jump: a rising square chirp (ported from the style demo's sfxJump(up=true)).
  jump: { build: () => tone('square', sweepExp(300, 700, 0.25), 0.01, 0.25, 0.45) },

  // Menu: three short blips at different pitches so move/select/back are easy to tell apart
  // by ear, all descended from the demo's `blip()`.
  menu_move: { build: () => tone('square', 660, 0.002, 0.045, 0.35) },
  menu_select: { build: () => arpeggio('square', [[880, 0.05], [1320, 0.07]], 0.002, 0.03, 0.35) },
  menu_back: { build: () => arpeggio('square', [[660, 0.05], [440, 0.07]], 0.002, 0.03, 0.3) },

  // Buy/cash: a little register "cha-ching" (two bright blips) plus a coin-ish tick.
  buy: {
    build: () => mix(
      arpeggio('square', [[900, 0.05], [1500, 0.09]], 0.002, 0.04, 0.35),
      place(noiseBurst(2500, 6000, 0.001, 0.04, 0.25, 3), 0.08, 0.16),
    ),
  },

  // Eating: a soft, low chomp.
  eat: { build: () => noiseBurst(150, 900, 0.004, 0.09, 0.4, 4) },

  // Can clink: two detuned high tones ringing out, for a metallic, inharmonic sound.
  can_clink: {
    build: () => mix(
      tone('triangle', 2600, 0.001, 0.18, 0.3),
      tone('triangle', 3850, 0.001, 0.14, 0.22),
    ),
  },

  // Chalking up: a soft puff of noise.
  chalk: { build: () => noiseBurst(300, 1200, 0.005, 0.07, 0.25, 5) },

  // Falling: a falling noise sweep (the scramble) into a dull thud (the catch/land).
  fall: {
    build: () => mix(
      gain(applyEnvelope(lowpass(noise(0.45, 6), 1200), 0.01, 0.42), 0.35),
      place(noiseBurst(60, 300, 0.002, 0.1, 0.55, 7), 0.4, 0.55),
    ),
  },

  // Bivy: settling in for the night on the wall — a soft rustle.
  bivy: { build: () => noiseBurst(400, 2200, 0.01, 0.22, 0.22, 8) },

  // Chase starting: three quick rising notes, an alarm.
  chase_start: { build: () => arpeggio('square', [[440, 0.09], [554, 0.09], [660, 0.14]], 0.003, 0.05, 0.4) },

  // Caught: a harsh falling buzz.
  caught: { build: () => tone('sawtooth', sweepExp(500, 90, 0.4), 0.005, 0.4, 0.4) },

  // Escape: a bright rising chirp, the opposite of "caught".
  escape: { build: () => tone('square', sweepExp(500, 1400, 0.3), 0.005, 0.3, 0.4) },

  // Summit: a short triumphant fanfare.
  summit: {
    build: () => arpeggio('triangle', [[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.3]], 0.004, 0.08, 0.45),
  },

  // Bail: a slow, somber falling tone.
  bail: { build: () => tone('triangle', sweepLinear(392, 262, 0.6), 0.01, 0.55, 0.35) },

  // Rain: a filtered noise texture, crossfaded so it can loop.
  rain: { loop: true, build: () => loopable(gain(bandpass(noise(2.0, 9), 900, 4500), 0.18), 0.08) },

  // Pack open: a quick zip-like noise sweep.
  pack_open: { build: () => gain(applyEnvelope(bandpass(noise(0.2, 10), 1200, 5000), 0.01, 0.18), 0.3) },

  // Error: two short low buzzes.
  error: { build: () => arpeggio('square', [[180, 0.09], [140, 0.13]], 0.002, 0.04, 0.4) },
};

type ManifestEntry = { id: string; file: string; durationMs: number; loop?: boolean };

export function buildSfx(): ManifestEntry[] {
  mkdirSync(SFX_DIR, { recursive: true });
  const entries: ManifestEntry[] = [];
  for (const [id, recipe] of Object.entries(recipes)) {
    const samples = normalizePeak(recipe.build(), 0.85);
    const file = `${id}.wav`;
    writeFileSync(join(SFX_DIR, file), encodeWav(samples));
    entries.push({ id, file, durationMs: Math.round((samples.length / SAMPLE_RATE) * 1000), ...(recipe.loop ? { loop: true } : {}) });
  }
  entries.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(join(SFX_DIR, 'manifest.json'), JSON.stringify(entries, null, 1) + '\n');
  return entries;
}
