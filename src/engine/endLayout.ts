// Where the text goes on the artist's end-screen drawings (public/assets/gfx/end-screens.json):
// one [x, y, w, h] box per text area, plus limits with the line spacing for each area.

export type TextBox = [number, number, number, number];
type AreaLimits = { chars: number; lines: number; lineHeight: number };
type EndScreenFile = Record<string, Record<string, TextBox>> & {
  limits?: Record<string, Record<string, AreaLimits>>;
};

const DEFAULT_LINE_HEIGHT = 9;   // 8 px glyphs and a 1 px gap
let file: EndScreenFile = {};

export function setEndLayouts(loaded: unknown): void {
  file = (loaded as EndScreenFile | null) ?? {};
}

export function endTextBox(screenId: string, area: string): TextBox | null {
  return file[screenId]?.[area] ?? null;
}

// The postcard address sits on printed rules 16 px apart; everything else is 9 px.
export function endLineHeight(screenId: string, area: string): number {
  return file.limits?.[screenId]?.[area]?.lineHeight ?? DEFAULT_LINE_HEIGHT;
}
