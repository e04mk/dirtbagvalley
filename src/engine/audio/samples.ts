// Recorded sounds: voice lines (public/assets/voice/) and SFX (public/assets/sfx/). Reads each
// folder's manifest.json, decodes files the first time they're needed, and plays them.
// A missing manifest or file is not an error: that sound just doesn't play.

import { audio, masterOut, positionalOut, onAudioUnlocked } from './audioCore';

type Folder = 'voice' | 'sfx';
type ManifestEntry = { id: string; file: string; say?: string };

// id -> file name, and spoken text -> id (for voice lines found by their `say`).
const files: Record<Folder, Map<string, string>> = { voice: new Map(), sfx: new Map() };
const idsBySay = new Map<string, string>();
const decoded = new Map<string, AudioBuffer>();
const loading = new Set<string>();

// The artist's manifest may be a list of {id, file} or a plain {id: file} object; take either.
function readManifest(folder: Folder, json: unknown): void {
  let entries: ManifestEntry[] = [];
  if (Array.isArray(json)) entries = json as ManifestEntry[];
  else if (json && typeof json === 'object') {
    const object = json as Record<string, unknown>;
    const list = object.entries ?? object.files ?? object.sounds;
    if (Array.isArray(list)) entries = list as ManifestEntry[];
    else {
      for (const [id, value] of Object.entries(object)) {
        if (typeof value === 'string') entries.push({ id, file: value });
        else if (value && typeof value === 'object' && 'file' in value) entries.push({ ...(value as ManifestEntry), id });
      }
    }
  }
  for (const entry of entries) {
    if (typeof entry.id !== 'string' || typeof entry.file !== 'string') continue;
    files[folder].set(entry.id, entry.file);
    if (folder === 'voice' && entry.say) idsBySay.set(entry.say, entry.id);
  }
}

async function loadManifest(folder: Folder): Promise<void> {
  try {
    const response = await fetch(`assets/${folder}/manifest.json`);
    if (!response.ok) return;
    readManifest(folder, await response.json());
  } catch {
    // no manifest yet: this folder stays silent
  }
}

// Called once at start-up; fetching is allowed before the first key press, playing isn't.
export function loadSoundManifests(): void {
  void loadManifest('voice');
  void loadManifest('sfx');
  // Decode the SFX once sound is allowed, so the first menu blip isn't late.
  onAudioUnlocked(() => {
    for (const id of files.sfx.keys()) void decode('sfx', id);
  });
}

export function hasSound(folder: Folder, id: string): boolean {
  return files[folder].has(id);
}

export function voiceIdForSay(say: string): string | null {
  return idsBySay.get(say) ?? null;
}

async function decode(folder: Folder, id: string): Promise<AudioBuffer | null> {
  const key = `${folder}/${id}`;
  const done = decoded.get(key);
  if (done) return done;
  const context = audio();
  const file = files[folder].get(id);
  if (!context || !file || loading.has(key)) return null;
  loading.add(key);
  try {
    const response = await fetch(`assets/${folder}/${file}`);
    if (!response.ok) return null;
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    decoded.set(key, buffer);
    return buffer;
  } catch {
    return null;
  } finally {
    loading.delete(key);
  }
}

// Plays a sound; dx (pixels from the listener) makes it positional, null plays it centred.
// Returns false when the sound doesn't exist, so callers can skip its bubble timing etc.
export function playSample(folder: Folder, id: string, dx: number | null, volume = 1): boolean {
  if (!files[folder].has(id)) return false;
  void decode(folder, id).then(buffer => {
    const context = audio();
    const master = masterOut();
    if (!buffer || !context || !master) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    let output: AudioNode | null;
    if (dx === null) {
      const gain = context.createGain();
      gain.gain.value = volume;
      gain.connect(master);
      output = gain;
    } else {
      output = positionalOut(dx, volume);
    }
    if (!output) return;
    source.connect(output);
    source.start();
  });
  return true;
}

// Looping sounds (rain in a storm): switched on and off every frame, started only once.
const loops = new Map<string, AudioBufferSourceNode>();
const loopsStarting = new Set<string>();

export function setSampleLoop(folder: Folder, id: string, on: boolean, volume = 1): void {
  const key = `${folder}/${id}`;
  const running = loops.get(key);
  if (!on) {
    loopsStarting.delete(key);
    if (running) {
      running.stop();
      loops.delete(key);
    }
    return;
  }
  if (running || loopsStarting.has(key) || !audio() || !files[folder].has(id)) return;
  loopsStarting.add(key);
  void decode(folder, id).then(buffer => {
    const context = audio();
    const master = masterOut();
    // Switched off (or failed) while it was loading: don't start it.
    if (!loopsStarting.delete(key) || !buffer || !context || !master) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(master);
    source.start();
    loops.set(key, source);
  });
}
