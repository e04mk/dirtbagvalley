// Lets the debug hook end a running chase (window.__dv.skipChase) without playing it.

let finishRunningChase: ((success: boolean) => void) | null = null;

export function setChaseFinisher(finisher: ((success: boolean) => void) | null): void {
  finishRunningChase = finisher;
}

// Returns false when no chase scene is running.
export function skipRunningChase(success: boolean): boolean {
  if (!finishRunningChase) return false;
  finishRunningChase(success);
  return true;
}
