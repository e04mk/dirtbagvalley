// Which page of the end sequence is showing ('paper', 'score', 'initials', 'table'), for the
// debug hook, so tests know when the initials entry is waiting for letters.

export type EndStep = 'paper' | 'score' | 'initials' | 'table';

let step: EndStep | null = null;

export function setEndStep(next: EndStep | null): void {
  step = next;
}

export function currentEndStep(): EndStep | null {
  return step;
}
