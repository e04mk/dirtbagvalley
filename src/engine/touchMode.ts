// Whether to show the on-screen phone controls: on touch screens, or when the page is opened with
// ?touch=1 (so they can be tried on a desktop). ?touch=0 turns them off.

export function isTouchMode(): boolean {
  const asked = new URLSearchParams(window.location.search).get('touch');
  if (asked === '1') return true;
  if (asked === '0') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}
