// Screen geometry shared by every scene: the 320x240 canvas and its three areas.

export const SCREEN_WIDTH = 320;
export const SCREEN_HEIGHT = 240;

// The world view at the top. Every location screen is exactly this size (no scrolling).
export const WORLD_Y = 0;
export const WORLD_HEIGHT = 176;

// The status bar: stats on the first text line, key hints on the second.
export const STATUS_Y = WORLD_Y + WORLD_HEIGHT;
export const STATUS_HEIGHT = 16;

// The camp strip at the bottom, a cutaway of your campsite.
export const STRIP_Y = STATUS_Y + STATUS_HEIGHT;
export const STRIP_HEIGHT = 48;

// Used when a location has no groundY of its own (contracts section 7: Camp 4 is 158).
export const DEFAULT_GROUND_Y = 158;

// The y of the climber's feet when standing in the camp strip, in strip-local pixels.
export const STRIP_GROUND_Y = 40;
