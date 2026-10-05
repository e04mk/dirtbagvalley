# Voice brief (for a reviewer who can listen)

What the voiced lines are, how they are made, and what the human dislikes about them.

## The problem
The human finds the voices poor: **intonation is weird and the accents sound strange**. Wanted
(TASK.md 3.13 and the Language rule): short outbursts (1–5 words, under ~2 s), English only, each
character with a heavy but recognisable accent from where they come from. The player and Lasse are
Swedes ("Yesus, it is cold."). Nobody speaks Swedish.

## How the voices are made
- Lines: every `say` field in `src/data` (barks in `src/data/npcs/*.ts`, dialogue, conversations).
  `text` is the on-screen line (light accent); `say` is what gets spoken (heavy accent spelling).
- Voices: `src/data/voices.ts` maps each character to a Piper model (`art/voices/*.onnx`) plus
  `lengthScale` and `pitch`.
- Build: `tools/audio/build-voices.ts` (Piper in a Python venv, then ffmpeg for pitch/tempo and
  loudness) writes `public/assets/voice/*.wav` (145 clips). Run with `npm run art`. Never hand-edit
  the WAVs; unchanged lines are skipped by hash.
- Reference recipe: `docs/reference/style-demo-voices.py`.

## Likely cause (not yet verified by ear)
Swedes use the Swedish models (`sv_SE-nst`, `sv_SE-lisa`) reading Swedish-style respellings, for
example `Hävv ju siin maj kamalått?` for "Have you seen my Camalot?". The model gives every word
Swedish word stress and melody, so the sentence is neither English nor Swedish. The German tourist
(`de_DE-thorsten`) and the French clerk (`fr_FR-tom`) are built the same way.

## Ideas to try
1. Milder respelling, closer to English spelling (keep only the typical sounds: j/y, v/w, short
   vowels, "Yesus").
2. English text phonemized by espeak-ng (en-us) and fed as phonemes to the Swedish model: keeps
   English stress and rhythm with Swedish voice and vowels.
3. A native English voice with only a few accent respellings, if 1 and 2 still sound off.
Compare per character, keep the best, and give the human 2–3 candidates to choose from.

## State (5 Oct 2026)
Accepted as "good enough for now"; the human will circle back. What is actually in the build: for the
sv_/de_/fr_ Piper voices, `tools/audio/build-voices.ts` turns the English `say` text into IPA with
espeak-ng (en-us) first, so the rhythm is English with the foreign voice's timbre; `say` lines were
re-tuned. An unfinished "signature outbursts" idea (`tools/audio/outbursts.ts`, `public/voice-preview.html`
and the test folders in `public/assets/`) is local only, not wired in and not committed.

## Rules
Read `CLAUDE.md` first. Voice ids and the manifest format are in `docs/contracts.md` (keep them).
Changes go through `src/data` (`say`, `voices.ts`) and `tools/audio`; `npm test` must stay green.
