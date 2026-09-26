// A tiny square/FM synth that plays the artist's note sequences in art/music/<tune>.json
// (title, summit, end, chase). One tune at a time; starting another stops the last.

import { audio, masterOut, envelope, onAudioUnlocked } from './audioCore';
import { logSound } from './audioLog';

// A note is {note, beats}: note is a name like "C#5", a MIDI number, or null for a rest.
type Note = { note: string | number | null; beats: number };
// gain is each voice's share of the music volume (0..1).
type Voice = { wave?: string; gain?: number; notes: Note[] };
type TuneFile = { bpm?: number; loop?: boolean; voices?: Voice[] };

// Vite bundles whatever tunes exist; no files just means no music.
const tuneFiles = import.meta.glob<TuneFile>('/art/music/*.json', { eager: true, import: 'default' });
const NOTE_STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MUSIC_VOLUME = 0.14;

let playing: OscillatorNode[] = [];
let loopTimer: ReturnType<typeof setTimeout> | null = null;
let wanted: string | null = null;   // a tune asked for before sound was allowed starts on unlock

function tuneNamed(name: string): TuneFile | null {
  const path = Object.keys(tuneFiles).find(key => key.endsWith(`/${name}.json`));
  return path ? tuneFiles[path] : null;
}

// "A4" is 440 Hz; "C#5", "Bb3" and MIDI numbers (69 = A4) work too.
export function noteToHz(pitch: string | number | null): number | null {
  if (pitch === null) return null;
  if (typeof pitch === 'number') return 440 * Math.pow(2, (pitch - 69) / 12);
  if (typeof pitch !== 'string') return null;
  const match = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(pitch.trim());
  if (!match) return null;
  let step = NOTE_STEPS[match[1].toUpperCase()];
  if (match[2] === '#') step += 1;
  if (match[2] === 'b') step -= 1;
  const midi = (Number(match[3]) + 1) * 12 + step;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Schedules one voice from `start`; returns how many seconds it lasts.
function scheduleVoice(context: AudioContext, out: AudioNode, voice: Voice, secondsPerBeat: number, start: number): number {
  let time = start;
  for (const { note, beats } of voice.notes) {
    const length = beats * secondsPerBeat;
    const hz = noteToHz(note);
    if (hz !== null) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = voice.wave === 'triangle' || voice.wave === 'sine' || voice.wave === 'sawtooth' ? voice.wave : 'square';
      osc.frequency.value = hz;
      if (voice.wave === 'fm') addFm(context, osc, hz, time, length, playing);
      envelope(gain, time, 0.005, MUSIC_VOLUME * (voice.gain ?? 0.5), Math.max(0.02, length * 0.9));
      osc.connect(gain);
      gain.connect(out);
      osc.start(time);
      osc.stop(time + length);
      playing.push(osc);
    }
    time += length;
  }
  return time - start;
}

// FM: a sine carrier whose pitch is wobbled by a second sine at twice the note, for a bell tone.
function addFm(context: AudioContext, carrier: OscillatorNode, hz: number, time: number, length: number, list: OscillatorNode[]): void {
  carrier.type = 'sine';
  const modulator = context.createOscillator();
  const depth = context.createGain();
  modulator.frequency.value = hz * 2;
  depth.gain.value = hz * 1.5;
  modulator.connect(depth);
  depth.connect(carrier.frequency);
  modulator.start(time);
  modulator.stop(time + length);
  list.push(modulator);
}

function startNow(name: string, tune: TuneFile): void {
  const context = audio();
  const master = masterOut();
  if (!context || !master) return;
  const voices = (tune.voices ?? []).filter(voice => Array.isArray(voice.notes));
  const secondsPerBeat = 60 / (tune.bpm ?? 120);
  const start = context.currentTime + 0.05;
  let longest = 0;
  for (const voice of voices) longest = Math.max(longest, scheduleVoice(context, master, voice, secondsPerBeat, start));
  if (tune.loop && longest > 0) {
    loopTimer = setTimeout(() => {
      playing = [];
      if (wanted === name) startNow(name, tune);
    }, longest * 1000);
  }
}

export function stopTune(): void {
  wanted = null;
  if (loopTimer) clearTimeout(loopTimer);
  loopTimer = null;
  for (const osc of playing) {
    try {
      osc.stop();
    } catch {
      // already stopped
    }
  }
  playing = [];
}

// loop: keep repeating until stopTune() (the chase music), unless the file says otherwise.
export function playTune(name: string, loop = false): void {
  stopTune();
  const tune = tuneNamed(name);
  logSound('tune', name);
  if (!tune) return;
  wanted = name;
  const withLoop = { ...tune, loop: tune.loop ?? loop };
  if (audio()) startSafely(name, withLoop);
  else onAudioUnlocked(() => { if (wanted === name) startSafely(name, withLoop); });
}

// A tune file in an unexpected shape must never stop the game; it just stays quiet.
function startSafely(name: string, tune: TuneFile): void {
  try {
    startNow(name, tune);
  } catch (error) {
    console.warn(`Tune ${name} could not play`, error);
  }
}
