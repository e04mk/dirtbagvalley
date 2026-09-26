// The one WebAudio context, its master volume and mute, and the positional output that every
// voice, animal call and ambience goes through (volume and stereo pan by distance, as in the demo).

// Positional rules from the contract: gain 1 - |dx|/230, pan dx/150, both clamped.
const HEARING_DISTANCE = 230;
const PAN_DISTANCE = 150;
const MASTER_VOLUME = 0.9;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
const unlockListeners: ((audio: AudioContext) => void)[] = [];

// Browsers only allow sound after a user gesture, so this runs on the first key press.
export function unlockAudio(): void {
  if (context) {
    if (context.state === 'suspended') void context.resume();
    return;
  }
  try {
    context = new AudioContext();
  } catch {
    return;   // no WebAudio (or blocked): the game simply stays silent
  }
  master = context.createGain();
  master.gain.value = muted ? 0 : MASTER_VOLUME;
  master.connect(context.destination);
  noise = makeNoise(context);
  for (const listener of unlockListeners) listener(context);
}

// Runs once sound is allowed (straight away if it already is).
export function onAudioUnlocked(listener: (audio: AudioContext) => void): void {
  if (context) listener(context);
  else unlockListeners.push(listener);
}

export function audio(): AudioContext | null {
  return context;
}

export function masterOut(): GainNode | null {
  return master;
}

// One second of white noise, looped or sliced by the huff, crackle and waterfall sounds.
export function noiseBuffer(): AudioBuffer | null {
  return noise;
}

function makeNoise(audioContext: AudioContext): AudioBuffer {
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
  const samples = buffer.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < samples.length; i++) {
    // A tiny fixed pseudo-random sequence, so the game never calls Math.random().
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    samples[i] = (seed / 0x3fffffff) - 1;
  }
  return buffer;
}

export function isMuted(): boolean {
  return muted;
}

export function toggleMute(): void {
  muted = !muted;
  if (master && context) master.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, context.currentTime, 0.02);
}

// How loud (0..1) and where (-1 left .. +1 right) a sound dx pixels from the listener is.
export function volumeAt(dx: number): number {
  return Math.max(0, 1 - Math.abs(dx) / HEARING_DISTANCE);
}

export function panAt(dx: number): number {
  return Math.max(-1, Math.min(1, dx / PAN_DISTANCE));
}

// A gain node placed dx pixels to the side of the listener; connect a sound into it.
export function positionalOut(dx: number, volume = 1): GainNode | null {
  if (!context || !master) return null;
  const gain = context.createGain();
  gain.gain.value = volume * volumeAt(dx);
  const panner = context.createStereoPanner();
  panner.pan.value = panAt(dx);
  gain.connect(panner);
  panner.connect(master);
  return gain;
}

// A quick attack and exponential decay on a gain, the shape of every blip and chirp.
export function envelope(gain: GainNode, start: number, attack: number, peak: number, decay: number): void {
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
}
