// For tests and screenshots only: show a weather without changing the game state
// (window.__dv.previewWeather). The real weather comes from state.weather.today.

import type { Weather } from '../sim';

let preview: Weather | null = null;

export function setWeatherPreview(weather: Weather | null): void {
  preview = weather;
}

export function weatherPreview(): Weather | null {
  return preview;
}
