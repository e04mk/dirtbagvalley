// A tiny offline synthesiser for SFX: oscillators, noise, simple filters and an envelope,
// worked out in plain sample math (no WebAudio in Node). The shapes are ported from the
// approved style-demo.html's live WebAudio SFX (see docs/reference/style-demo.html around
// sfxJump/sfxHup/sfxLand/blip), so the offline versions sound the same, just baked to a WAV.
import { SAMPLE_RATE } from './wav';

export type Wave = 'sine' | 'square' | 'sawtooth' | 'triangle';

export function samplesFor(seconds: number): number {
  return Math.max(0, Math.round(seconds * SAMPLE_RATE));
}

function waveform(wave: Wave, phase: number): number {
  const p = phase - Math.floor(phase); // wrap to 0..1
  switch (wave) {
    case 'sine': return Math.sin(p * Math.PI * 2);
    case 'square': return p < 0.5 ? 1 : -1;
    case 'sawtooth': return 2 * p - 1;
    case 'triangle': return p < 0.5 ? -1 + 4 * p : 3 - 4 * p;
  }
}

/**
 * Renders one oscillator. `freqAt(t)` gives the frequency in Hz at time `t` seconds from the
 * start, so a sweep (like a jump's pitch rise) just needs a function instead of a constant.
 * Phase is accumulated sample by sample so a changing frequency doesn't click.
 */
export function oscillator(wave: Wave, freqAt: number | ((t: number) => number), durationSec: number): Float32Array {
  const freq = typeof freqAt === 'function' ? freqAt : () => freqAt;
  const n = samplesFor(durationSec);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    phase += freq(t) / SAMPLE_RATE;
    out[i] = waveform(wave, phase);
  }
  return out;
}

/** A tiny deterministic PRNG (mulberry32), so noise() never uses Math.random(): every SFX must
 * come out byte-identical on every `npm run art` run, whatever order the recipes build in. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** White noise from a fixed seed (default 1), so the same call always renders the same samples. */
export function noise(durationSec: number, seed = 1): Float32Array {
  const n = samplesFor(durationSec);
  const out = new Float32Array(n);
  const random = mulberry32(seed);
  for (let i = 0; i < n; i++) out[i] = random() * 2 - 1;
  return out;
}

/** One-pole low-pass; rough but plenty for lo-fi Mac-style SFX. */
export function lowpass(samples: Float32Array, cutoffHz: number): Float32Array {
  const dt = 1 / SAMPLE_RATE;
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const alpha = dt / (rc + dt);
  const out = new Float32Array(samples.length);
  let prev = 0;
  for (let i = 0; i < samples.length; i++) {
    prev += alpha * (samples[i] - prev);
    out[i] = prev;
  }
  return out;
}

/** One-pole high-pass, the complement of `lowpass`. */
export function highpass(samples: Float32Array, cutoffHz: number): Float32Array {
  const dt = 1 / SAMPLE_RATE;
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const alpha = rc / (rc + dt);
  const out = new Float32Array(samples.length);
  let prevIn = 0;
  let prevOut = 0;
  for (let i = 0; i < samples.length; i++) {
    const cur = alpha * (prevOut + samples[i] - prevIn);
    prevIn = samples[i];
    prevOut = cur;
    out[i] = cur;
  }
  return out;
}

export function bandpass(samples: Float32Array, lowHz: number, highHz: number): Float32Array {
  return lowpass(highpass(samples, lowHz), highHz);
}

/**
 * The style demo's envelope shape: an exponential rise from near-zero to 1 over `attackSec`,
 * then an exponential fall from 1 back to near-zero over `decaySec` (its `env(g,t,a,peak,dec)`,
 * with the peak level applied separately here via `gain`).
 */
export function applyEnvelope(samples: Float32Array, attackSec: number, decaySec: number): Float32Array {
  const out = new Float32Array(samples.length);
  const floor = 0.0001;
  const aN = Math.max(1, samplesFor(attackSec));
  const dN = Math.max(1, samplesFor(decaySec));
  for (let i = 0; i < samples.length; i++) {
    let level: number;
    if (i <= aN) {
      level = floor * Math.pow(1 / floor, i / aN);
    } else {
      level = Math.pow(floor, Math.min(1, (i - aN) / dN));
    }
    out[i] = samples[i] * level;
  }
  return out;
}

export function gain(samples: Float32Array, amount: number): Float32Array {
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * amount;
  return out;
}

/** Mixes buffers together (shorter ones just stop contributing early). */
export function mix(...bufs: Float32Array[]): Float32Array {
  const len = Math.max(0, ...bufs.map((b) => b.length));
  const out = new Float32Array(len);
  for (const b of bufs) for (let i = 0; i < b.length; i++) out[i] += b[i];
  return out;
}

/** Places `src` into a buffer of length `totalSec`, starting at `atSec`. */
export function place(src: Float32Array, atSec: number, totalSec: number): Float32Array {
  const out = new Float32Array(samplesFor(totalSec));
  const start = samplesFor(atSec);
  for (let i = 0; i < src.length; i++) {
    const j = start + i;
    if (j >= 0 && j < out.length) out[j] += src[i];
  }
  return out;
}

export function concat(...bufs: Float32Array[]): Float32Array {
  const len = bufs.reduce((a, b) => a + b.length, 0);
  const out = new Float32Array(len);
  let offset = 0;
  for (const b of bufs) {
    out.set(b, offset);
    offset += b.length;
  }
  return out;
}

export function silence(durationSec: number): Float32Array {
  return new Float32Array(samplesFor(durationSec));
}

/** Scales so the loudest sample hits `peak` (default a safe -1 dBish), never up if already quieter than needed to clip. */
export function normalizePeak(samples: Float32Array, peak = 0.9): Float32Array {
  let max = 0;
  for (const s of samples) max = Math.max(max, Math.abs(s));
  if (max === 0) return samples;
  const scale = peak / max;
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * scale;
  return out;
}

/** Crossfades the buffer's tail into its head so it can loop seamlessly (used for the rain loop). */
export function loopable(samples: Float32Array, crossfadeSec: number): Float32Array {
  const n = samples.length;
  const fadeN = Math.min(n >> 1, samplesFor(crossfadeSec));
  const out = samples.slice();
  for (let i = 0; i < fadeN; i++) {
    const mixT = i / fadeN; // 0 at the very start, 1 at the end of the fade zone
    const tailSample = samples[n - fadeN + i];
    out[i] = out[i] * mixT + tailSample * (1 - mixT);
  }
  return out.slice(0, n - fadeN);
}
