// Lets the debug hook wait until the game has loaded and drawn a few frames,
// so e2e screenshots never catch a half-loaded screen.

let resolveBooted: () => void = () => {};
const booted = new Promise<void>(resolve => { resolveBooted = resolve; });

export function whenBooted(): Promise<void> {
  return booted;
}

export function markBooted(): void {
  resolveBooted();
}

function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()));
}

export async function screenshotReady(): Promise<void> {
  await booted;
  // Three frames: one to create the scenes, one to draw them, one for the palette pass.
  await nextFrame();
  await nextFrame();
  await nextFrame();
}
