// Turns every VoiceLine (lines.ts) into a WAV under public/assets/voice/, using Piper for the
// neural TTS and ffmpeg for the per-character pitch/tempo tweak and loudness normalisation
// (TASK 3.13; recipe matches docs/reference/style-demo-voices.py). Lines whose text+voice
// haven't changed since the last build are skipped (hashed against the existing manifest), so
// a rerun after a small content edit only re-synthesises what changed.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { collectLines, type VoiceLine } from './lines';
import type { Voice } from '../../src/data';

export const VOICE_DIR = 'public/assets/voice';
const MODELS_DIR = 'art/voices';
const PYTHON = join('.venv', 'bin', 'python');

type ManifestEntry = {
  id: string;
  file: string;
  hash: string;
  durationMs: number;
  kind: 'bark' | 'dialogue' | 'conversation';
  say: string; // engine falls back to matching this when an id doesn't (see samples.ts's voiceIdForSay)
  npc?: string;
  dialogue?: string;
  node?: string;
  conversation?: string;
  gender?: 'm' | 'f';
};

function lineHash(line: VoiceLine): string {
  const key = `v4|${line.voice.piper}|${line.voice.lengthScale}|${line.voice.pitch}|${line.say}`;
  return createHash('sha1').update(key).digest('hex').slice(0, 12);
}

function phonemizeEnglish(text: string): string {
  // Split into sentences so punctuation and pauses between sentences are preserved
  const sentenceMatches = text.match(/[^.!?]+(?:[.!?]+|$)/g) || [text];
  const outLines: string[] = [];

  for (const rawSentence of sentenceMatches) {
    const trimmed = rawSentence.trim();
    if (!trimmed) continue;
    const punctMatch = trimmed.match(/([.!?]+)$/);
    const punct = punctMatch ? punctMatch[1] : '';
    const textWithoutPunct = punctMatch ? trimmed.slice(0, -punct.length).trim() : trimmed;

    // Handle commas inside the sentence: split clauses by comma to preserve comma pauses
    const clauseParts = textWithoutPunct.split(/(,)/);
    const clauseIpaParts: string[] = [];

    for (const part of clauseParts) {
      if (part === ',') {
        clauseIpaParts.push(',');
      } else if (part.trim()) {
        try {
          const ipa = execFileSync('espeak-ng', ['-q', '--ipa=3', '-v', 'en-us', part.trim()])
            .toString()
            .replace(/\u200d/g, '')
            .replace(/[\r\n]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (ipa) clauseIpaParts.push(ipa);
        } catch {
          clauseIpaParts.push(part.trim());
        }
      }
    }

    if (clauseIpaParts.length > 0) {
      let sentenceIpa = '';
      for (const piece of clauseIpaParts) {
        if (piece === ',') {
          sentenceIpa = sentenceIpa.trimEnd() + ', ';
        } else {
          sentenceIpa += piece + ' ';
        }
      }
      outLines.push(`[[${sentenceIpa.trim()}${punct}]]`);
    }
  }

  return outLines.join('\n');
}

function loadPreviousManifest(): Map<string, ManifestEntry> {
  const path = join(VOICE_DIR, 'manifest.json');
  if (!existsSync(path)) return new Map();
  try {
    const entries: ManifestEntry[] = JSON.parse(readFileSync(path, 'utf8'));
    return new Map(entries.map((e) => [e.id, e]));
  } catch {
    return new Map();
  }
}

function modelPaths(voice: Voice): { onnx: string; config: string } | null {
  const onnx = join(MODELS_DIR, `${voice.piper}.onnx`);
  const config = join(MODELS_DIR, `${voice.piper}.onnx.json`);
  if (!existsSync(onnx) || !existsSync(config)) return null;
  return { onnx, config };
}

function ffmpegFilter(pitch: number): string {
  const base = 'highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11';
  if (pitch === 1.0) return base;
  return `asetrate=22050*${pitch},aresample=22050,atempo=${(1 / pitch).toFixed(4)},${base}`;
}

function synthesizeOne(line: VoiceLine, scratchDir: string): { file: string; durationMs: number } {
  const model = modelPaths(line.voice);
  if (!model) throw new Error(`missing Piper model for voice '${line.voice.id}' (${line.voice.piper})`);
  const rawFile = join(scratchDir, 'raw.wav');

  // For foreign voice models (sv_SE, de_DE, fr_FR), pass English text through espeak-ng to get
  // natural English rhythm and stress with sentence pauses and punctuation preserved.
  let input = line.say;
  if (!input.startsWith('[[') && (line.voice.piper.startsWith('sv_') || line.voice.piper.startsWith('de_') || line.voice.piper.startsWith('fr_'))) {
    input = phonemizeEnglish(input);
  }

  execFileSync(PYTHON, [
    '-m', 'piper', '-m', model.onnx, '-c', model.config,
    '--length-scale', String(line.voice.lengthScale), '-f', rawFile,
  ], { input });

  const finalFile = join(VOICE_DIR, line.file);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', rawFile,
    '-af', ffmpegFilter(line.voice.pitch), '-ar', '22050', '-ac', '1', '-acodec', 'pcm_s16le', finalFile,
  ]);

  const durationOut = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', finalFile,
  ]).toString().trim();
  return { file: line.file, durationMs: Math.round(parseFloat(durationOut) * 1000) };
}

/** Builds every voiced line. Returns the finished manifest entries and any lines that couldn't
 * be (re)built because the Piper venv or a voice model is missing (see docs/status/artist.md). */
export function buildVoices(): { entries: ManifestEntry[]; skipped: { id: string; reason: string }[] } {
  mkdirSync(VOICE_DIR, { recursive: true });
  const lines = collectLines();
  const previous = loadPreviousManifest();
  const havePiper = existsSync(PYTHON);
  const scratchDir = join(tmpdir(), 'dv-voice-build');
  mkdirSync(scratchDir, { recursive: true });

  const entries: ManifestEntry[] = [];
  const skipped: { id: string; reason: string }[] = [];

  for (const line of lines) {
    const hash = lineHash(line);
    const prev = previous.get(line.id);
    if (prev && prev.hash === hash && existsSync(join(VOICE_DIR, prev.file))) {
      // Backfill fields older manifests didn't have yet (e.g. `say`), without re-synthesizing.
      entries.push({ ...prev, say: line.say });
      continue;
    }
    if (!havePiper) {
      skipped.push({ id: line.id, reason: 'no .venv (Piper not installed) — run the setup in docs/status/artist.md' });
      continue;
    }
    try {
      const { file, durationMs } = synthesizeOne(line, scratchDir);
      entries.push({
        id: line.id, file, hash, durationMs, kind: line.kind, say: line.say,
        npc: line.npc, dialogue: line.dialogue, node: line.node, conversation: line.conversation, gender: line.gender,
      });
    } catch (err) {
      skipped.push({ id: line.id, reason: err instanceof Error ? err.message : String(err) });
    }
  }

  rmSync(scratchDir, { recursive: true, force: true });
  entries.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(join(VOICE_DIR, 'manifest.json'), JSON.stringify(entries, null, 1) + '\n');
  return { entries, skipped };
}
