// Animal calls and nature sounds, synthesised live with WebAudio (ported from the style demo).
// Each call is placed dx pixels from the listener, so it's louder and panned when close.

import { audio, noiseBuffer, positionalOut, envelope } from './audioCore';
import { rngStateFromSeed, nextRandom } from '../../sim/rng';
import { logSound } from './audioLog';

// Sound has its own random stream, so whether audio is on never changes what the NPCs do.
let randomState = rngStateFromSeed(0x50f7);
function soundRandom(): number {
  const step = nextRandom(randomState);
  randomState = step.next;
  return step.value;
}

type Call = (context: AudioContext, out: GainNode, now: number) => void;

function tone(context: AudioContext, type: OscillatorType, out: AudioNode): { osc: OscillatorNode; gain: GainNode } {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.connect(gain);
  gain.connect(out);
  return { osc, gain };
}

// A short burst of filtered noise (a huff, a crackle pop, a footstep).
function noiseBurst(context: AudioContext, out: AudioNode, start: number, filter: BiquadFilterType, hz: number, peak: number, decay: number): void {
  const buffer = noiseBuffer();
  if (!buffer) return;
  const source = context.createBufferSource();
  const shape = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  shape.type = filter;
  shape.frequency.value = hz;
  envelope(gain, start, 0.005, peak, decay);
  source.connect(shape);
  shape.connect(gain);
  gain.connect(out);
  source.start(start, soundRandom() * 0.5);
  source.stop(start + decay + 0.05);
}

// Vibrato or a growl's tremble: a slow oscillator wobbling another sound's parameter.
function wobble(context: AudioContext, target: AudioParam, hz: number, depth: number, start: number, stop: number): void {
  const lfo = context.createOscillator();
  const depthGain = context.createGain();
  lfo.frequency.value = hz;
  depthGain.gain.value = depth;
  lfo.connect(depthGain);
  depthGain.connect(target);
  lfo.start(start);
  lfo.stop(stop);
}

const chipmunkChatter: Call = (context, out, now) => {
  for (let i = 0; i < 4; i++) {
    const start = now + i * 0.085;
    const { osc, gain } = tone(context, 'sine', out);
    osc.frequency.setValueAtTime(3600, start);
    osc.frequency.exponentialRampToValueAtTime(2300, start + 0.05);
    envelope(gain, start, 0.005, 0.5, 0.05);
    osc.start(start);
    osc.stop(start + 0.08);
  }
};

// Two throaty croaks: a falling sawtooth through a band-pass, roughened by fast vibrato.
function croaks(context: AudioContext, out: GainNode, now: number, count: number, gap: number, highHz: number, lowHz: number, filterHz: number): void {
  for (let i = 0; i < count; i++) {
    const start = now + i * gap;
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = filterHz;
    band.Q.value = 1.3;
    band.connect(out);
    const { osc, gain } = tone(context, 'sawtooth', band);
    osc.frequency.setValueAtTime(highHz, start);
    osc.frequency.exponentialRampToValueAtTime(lowHz, start + 0.3);
    wobble(context, osc.frequency, 31, 60, start, start + 0.4);
    envelope(gain, start, 0.02, 0.8, 0.3);
    osc.start(start);
    osc.stop(start + 0.4);
  }
}

const ravenCroak: Call = (context, out, now) => croaks(context, out, now, 2, 0.42, 420, 250, 1000);
// Steller's jay: harsher and higher, three quick shacks.
const jaySquawk: Call = (context, out, now) => croaks(context, out, now, 3, 0.18, 1400, 900, 2200);

const bearHuff: Call = (context, out, now) => {
  for (let i = 0; i < 2; i++) noiseBurst(context, out, now + i * 0.45, 'lowpass', 380, 1.2, 0.32);
};

const bearGrowl: Call = (context, out, now) => {
  bearHuff(context, out, now);
  const start = now + 0.9;
  const low = context.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 300;
  low.connect(out);
  const { osc, gain } = tone(context, 'sawtooth', low);
  osc.frequency.value = 62;
  envelope(gain, start, 0.1, 0.7, 0.7);
  wobble(context, gain.gain, 11, 0.35, start, start + 0.9);
  osc.start(start);
  osc.stop(start + 0.9);
};

const coyoteYip: Call = (context, out, now) => {
  for (let i = 0; i < 3; i++) {
    const start = now + i * 0.14;
    const { osc, gain } = tone(context, 'sine', out);
    osc.frequency.setValueAtTime(850, start);
    osc.frequency.exponentialRampToValueAtTime(1500, start + 0.08);
    envelope(gain, start, 0.01, 0.5, 0.09);
    osc.start(start);
    osc.stop(start + 0.12);
  }
  // Then the howl: up and down, with a wavering voice.
  const start = now + 0.5;
  const { osc, gain } = tone(context, 'sine', out);
  osc.frequency.setValueAtTime(640, start);
  osc.frequency.linearRampToValueAtTime(1150, start + 0.5);
  osc.frequency.linearRampToValueAtTime(820, start + 1.2);
  wobble(context, osc.frequency, 6, 22, start, start + 1.3);
  envelope(gain, start, 0.15, 0.45, 1.1);
  osc.start(start);
  osc.stop(start + 1.3);
};

const owlHoot: Call = (context, out, now) => {
  // Great horned owl: hoo, hoo-hoo, hoo.
  [0, 0.5, 0.7, 1.1].forEach((offset, i) => {
    const start = now + offset;
    const { osc, gain } = tone(context, 'sine', out);
    osc.frequency.setValueAtTime(i === 0 ? 330 : 310, start);
    osc.frequency.linearRampToValueAtTime(290, start + 0.2);
    envelope(gain, start, 0.04, 0.4, 0.22);
    osc.start(start);
    osc.stop(start + 0.3);
  });
};

const crickets: Call = (context, out, now) => {
  for (let i = 0; i < 3; i++) {
    const start = now + i * 0.05;
    const { osc, gain } = tone(context, 'sine', out);
    osc.frequency.value = 4700;
    envelope(gain, start, 0.004, 0.3, 0.03);
    osc.start(start);
    osc.stop(start + 0.04);
  }
};

const fireCrackle: Call = (context, out, now) => {
  for (let i = 0; i < 5; i++) noiseBurst(context, out, now + soundRandom() * 0.5, 'highpass', 1800, 0.6, 0.02);
};

// Call ids match Animal.call in src/data/animals.ts, plus the ambience ones.
const CALLS: Record<string, { play: Call; volume: number }> = {
  chipmunk_chatter: { play: chipmunkChatter, volume: 0.5 },
  raven_croak: { play: ravenCroak, volume: 0.7 },
  jay_squawk: { play: jaySquawk, volume: 0.5 },
  bear_huff: { play: bearHuff, volume: 1 },
  bear_growl: { play: bearGrowl, volume: 1 },
  coyote_yip: { play: coyoteYip, volume: 0.6 },
  owl_hoot: { play: owlHoot, volume: 0.35 },
  crickets: { play: crickets, volume: 0.12 },
  fire_crackle: { play: fireCrackle, volume: 0.5 },
};

export function isKnownCall(id: string): boolean {
  return id in CALLS;
}

// Plays a call dx pixels from the listener. Unknown ids and locked audio are silent.
export function playCall(id: string, dx: number): void {
  const call = CALLS[id];
  if (!call) return;
  logSound('call', id);
  const context = audio();
  const out = positionalOut(dx, call.volume);
  if (!context || !out) return;
  call.play(context, out, context.currentTime);
}

// For sounds that come from all around (crickets): a random spot within a screen's width.
export function randomOffset(width: number): number {
  return (soundRandom() - 0.5) * width;
}
