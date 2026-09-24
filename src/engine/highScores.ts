// The local top-10 high-score table (contracts section 6), the only thing the game stores.
// Browser storage can be blocked or full, so every access is wrapped: the game must work without it.

export type HighScore = {
  initials: string;
  score: number;
  dirtbag: number;
  karma: number;
  climbing: number;
  wall: string | null;
  endCause: string;
  days: number;
  seed: number;
  gender: 'm' | 'f';
  date: string;          // "1994-..." is the story date; this is the real date it was played
};

const STORAGE_KEY = 'dv.highscores';
const MAX_ENTRIES = 10;

// Used when storage doesn't work, so the table still shows this session's scores.
let memoryTable: HighScore[] = [];

export function loadHighScores(): HighScore[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return memoryTable;
    const parsed = JSON.parse(raw) as HighScore[];
    return Array.isArray(parsed) ? parsed : memoryTable;
  } catch {
    return memoryTable;
  }
}

// True when the score would make the table.
export function qualifies(score: number): boolean {
  const table = loadHighScores();
  return table.length < MAX_ENTRIES || score > table[table.length - 1].score;
}

// Adds an entry and returns its place in the table (0 is the top), or -1 if it didn't make it.
export function addHighScore(entry: HighScore): number {
  const table = [...loadHighScores(), entry].sort((a, b) => b.score - a.score).slice(0, MAX_ENTRIES);
  memoryTable = table;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(table));
  } catch {
    // Storage blocked or full: keep the table in memory for this session only.
  }
  return table.indexOf(entry);
}
