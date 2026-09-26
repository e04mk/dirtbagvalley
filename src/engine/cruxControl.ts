// Lets the debug hook end a running crux mini-game (window.__dv.skipCrux) without playing it.

let finishRunningCrux: ((success: boolean, placements?: number) => void) | null = null;

export function setCruxFinisher(finisher: ((success: boolean, placements?: number) => void) | null): void {
  finishRunningCrux = finisher;
}

// Returns false when no crux scene is running.
export function skipRunningCrux(success: boolean, placements?: number): boolean {
  if (!finishRunningCrux) return false;
  finishRunningCrux(success, placements);
  return true;
}
