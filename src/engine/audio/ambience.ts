// The sound of the place you're in: animals and campfires among the location's props, crickets,
// owls and far-off coyotes at night, and the location's own ambience (Yosemite Falls, the
// Merced, cars on Northside Drive). Called every frame by the Location scene with where the player stands.

import type { Location } from '../../data';
import { animals } from '../../data';
import type { GameState } from '../../sim';
import { checkCondition } from '../../sim';
import { audio, masterOut, noiseBuffer, onAudioUnlocked, panAt, volumeAt, positionalOut, envelope } from './audioCore';
import { playCall, randomOffset } from './animalCalls';

type AmbienceSource = NonNullable<Location['ambience']>[number];

// Props that aren't animals but still make noise, by gfx id; range is how near you must be.
const PROP_SOUNDS: Record<string, { call: string; range: number; every: [number, number] }> = {
  fx_campfire: { call: 'fire_crackle', range: 60, every: [0.5, 0.6] },
};
const NIGHT_SOUNDS = [
  { call: 'crickets', every: [0.6, 1.8] as [number, number], spread: 300 },
  { call: 'owl_hoot', every: [25, 50] as [number, number], spread: 400 },
  { call: 'coyote_yip', every: [40, 90] as [number, number], spread: 440 },
];
// Steady water sounds: loud near the source, and faintly anywhere in that location.
const WATER = {
  // Yosemite Falls is nearly dry in August and September: a thin trickle and splash, not a roar.
  falls: { rumbleHz: 900, sprayHz: 3800, near: 0.1, far: 0.02 },
  river: { rumbleHz: 700, sprayHz: 3200, near: 0.18, far: 0.03 },
};
type WaterSound = keyof typeof WATER;
const CAR_EVERY: [number, number] = [8, 20];

// Seconds until each sound source may sound again, keyed by a name for the source.
const waits = new Map<string, number>();
const water = new Map<WaterSound, { gain: GainNode; pan: StereoPannerNode }>();

function between([min, max]: [number, number]): number {
  return min + (max - min) * (0.5 + randomOffset(1));
}

// True when the named source's wait is over; then it starts a new wait.
function due(key: string, dt: number, every: [number, number]): boolean {
  const left = (waits.get(key) ?? between(every)) - dt;
  waits.set(key, left > 0 ? left : between(every));
  return left <= 0;
}

// Falls and river: two bands of looping noise (deep rumble and spray hiss), as in the demo.
function startWater(context: AudioContext, sound: WaterSound): void {
  const buffer = noiseBuffer();
  const master = masterOut();
  if (!buffer || !master) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const rumble = context.createBiquadFilter();
  rumble.type = 'lowpass';
  rumble.frequency.value = WATER[sound].rumbleHz;
  const spray = context.createBiquadFilter();
  spray.type = 'bandpass';
  spray.frequency.value = WATER[sound].sprayHz;
  spray.Q.value = 0.6;
  const hiss = context.createGain();
  hiss.gain.value = 0.35;
  const gain = context.createGain();
  gain.gain.value = 0;
  const pan = context.createStereoPanner();
  source.connect(rumble);
  rumble.connect(gain);
  source.connect(spray);
  spray.connect(hiss);
  hiss.connect(gain);
  gain.connect(pan);
  pan.connect(master);
  source.start();
  water.set(sound, { gain, pan });
}

onAudioUnlocked(context => {
  startWater(context, 'falls');
  startWater(context, 'river');
});

// A car passing on the road: filtered noise swelling and fading while it pans across.
function carPasses(dx: number): void {
  const context = audio();
  const buffer = noiseBuffer();
  const out = positionalOut(0, 0.25);
  if (!context || !buffer || !out) return;
  const now = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const low = context.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 500;
  const gain = context.createGain();
  envelope(gain, now, 1.2, 0.6 * Math.max(0.3, volumeAt(dx)), 1.6);
  source.connect(low);
  low.connect(gain);
  gain.connect(out);
  source.start(now);
  source.stop(now + 3);
}

function updateWater(sources: AmbienceSource[], playerX: number): void {
  const context = audio();
  if (!context) return;
  for (const [sound, loop] of water) {
    let volume = 0;
    let pan = 0;
    for (const source of sources) {
      if (source.sound !== sound) continue;
      const dx = source.x === undefined ? 0 : source.x - playerX;
      volume = Math.max(volume, WATER[sound].far + WATER[sound].near * volumeAt(dx));
      pan = panAt(dx);
    }
    loop.gain.gain.setTargetAtTime(volume, context.currentTime, 0.3);
    loop.pan.pan.setTargetAtTime(pan, context.currentTime, 0.3);
  }
}

// playerX is null while the player isn't walking here: then only the steady sounds go on.
export function updateAmbience(location: Location, state: GameState, playerX: number | null, dt: number): void {
  const sources = location.ambience ?? [];
  if (playerX === null) return;
  updateWater(sources, playerX);
  if (!audio()) return;
  for (const [index, prop] of (location.props ?? []).entries()) {
    if (!checkCondition(state, prop.when)) continue;
    const dx = prop.x + 8 - playerX;
    const animal = animals.find(candidate => candidate.sprite === prop.gfx);
    const sound = animal ? { call: animal.call, range: animal.hearRange, every: animal.cooldown } : PROP_SOUNDS[prop.gfx];
    if (sound && Math.abs(dx) < sound.range && due(`${location.id}/${index}`, dt, sound.every)) playCall(sound.call, dx);
  }
  for (const source of sources) {
    if (source.sound === 'cars' && due(`${location.id}/cars`, dt, CAR_EVERY)) carPasses(source.x === undefined ? randomOffset(300) : source.x - playerX);
  }
  if (state.phase !== 'night') return;
  for (const night of NIGHT_SOUNDS) {
    if (due(`night/${night.call}`, dt, night.every)) playCall(night.call, randomOffset(night.spread));
  }
}

// Leaving the world (a chase, the end screen) quiets the water.
export function silenceAmbience(): void {
  const context = audio();
  if (!context) return;
  for (const loop of water.values()) loop.gain.gain.setTargetAtTime(0, context.currentTime, 0.2);
}
