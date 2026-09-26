// Turns what the sim says happened into sounds: coins, eating, climbing, chases and the end.
// The sound twin of eventRouter.ts; scenes add only the sounds of their own keys (menus, jumps).

import type { SimEvent } from '../../sim';
import { animals } from '../../data';
import { onSimEvents } from '../session';
import { playSfx } from './sfx';
import { playCall } from './animalCalls';
import { playTune, stopTune } from './tunes';
import { silenceAmbience } from './ambience';

// Where the chaser is heard from: behind you, on the left.
const CHASER_DX = -110;

function soundFor(event: SimEvent): void {
  switch (event.type) {
    case 'stat_changed':
      if (event.stat === 'money') playSfx(event.to < event.from ? 'buy' : 'can_clink');
      if (event.stat === 'hunger' && event.to < event.from - 1) playSfx('eat');
      break;
    case 'rejected':
      playSfx('error');
      break;
    case 'found':
      // Money already clinks (stat_changed); a found thing gets the pick-up blip.
      if (!event.money) playSfx('menu_select');
      break;
    case 'climbed':
    case 'wall_started':
      playSfx('chalk');
      break;
    case 'pitch_done':
      if (event.success) playSfx('chalk');
      break;
    case 'bivy':
      playSfx('bivy');
      break;
    case 'crux_over':
      if (!event.success) playSfx('fall');
      break;
    case 'collapsed':
      playSfx('fall');
      break;
    case 'bailed':
      playSfx('bail');
      break;
    case 'chase_start': {
      playSfx('chase_start');
      // The bear growls and the coyote yips behind you; the ranger just shouts (his bark).
      const animal = animals.find(candidate => candidate.id === event.threat);
      if (animal) playCall(animal.id === 'bear' ? 'bear_growl' : animal.call, CHASER_DX);
      silenceAmbience();
      playTune('chase', true);
      break;
    }
    case 'chase_over':
      stopTune();
      playSfx(event.success ? 'escape' : 'caught');
      break;
    case 'run_over':
      silenceAmbience();
      if (event.cause === 'summit') playSfx('summit');
      playTune(event.cause === 'summit' ? 'summit' : 'end');
      break;
    default:
      break;
  }
}

export function installSoundEvents(): void {
  onSimEvents((events, _state, newRun) => {
    if (newRun) {
      playTune('title');
      return;
    }
    // Sound must never break the game: a failing sound is logged and skipped.
    for (const event of events) {
      try {
        soundFor(event);
      } catch (error) {
        console.warn('Sound failed for', event.type, error);
      }
    }
  });
}
