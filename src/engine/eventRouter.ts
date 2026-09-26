// Turns what the sim says happened into things the player sees: short messages, a dialogue,
// a chase or the end screen. The only place that reacts to SimEvents in general.

import type { SimEvent, GameState } from '../sim';
import { items, threats, npcs, walls } from '../data';
import { onSimEvents } from './session';
import { present, presentNow } from './presentQueue';
import { flash } from './flash';
import { t, formatMoney } from '../ui/strings';

function npcName(id: string): string {
  return npcs.find(npc => npc.id === id)?.name ?? id;
}

function itemName(id: string): string {
  return items.find(item => item.id === id)?.name ?? id;
}

function itemIcon(id: string): string {
  return items.find(item => item.id === id)?.icon ?? `icon_${id}`;
}

// The found line, and the money under it when there was some.
function foundText(textId: string, money: number | undefined): string {
  return money ? `${t(textId)}\n+${formatMoney(money)}` : t(textId);
}

function wallName(id: string): string {
  return walls.find(wall => wall.id === id)?.name ?? id;
}

// cragRaiders: who got at the food you left at the base while you climbed (shown after the climb).
function handle(event: SimEvent, state: GameState, quiet: Set<string>, cragRaiders: string[]): void {
  switch (event.type) {
    case 'stashed':
      flash(t('flash_stashed', { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    case 'unstashed':
      flash(t('flash_unstashed', { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    case 'raid': {
      const key = event.at === 'crag' ? `flash_raid_crag_${event.by}` : `flash_raid_${event.by}`;
      flash(t(key, { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    }
    case 'item_gained':
      if (quiet.has(event.item)) break;
      flash(t('flash_item_gained', { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    case 'item_lost':
      if (quiet.has(event.item)) break;
      flash(t('flash_item_lost', { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    case 'rejected':
      flash(t(`reason_${event.reason}`));
      break;
    case 'found':
      flash(foundText(event.textId, event.money), event.item ? itemIcon(event.item) : 'icon_coins');
      break;
    case 'packed':
      flash(t('flash_packed', { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    case 'unpacked':
      flash(t('flash_unpacked', { n: event.n, item: itemName(event.item).toUpperCase() }));
      break;
    case 'night_cold':
      flash(t('flash_night_cold', { n: event.warmthLost }));
      break;
    case 'collapsed':
      flash(t('flash_collapsed'));
      break;
    case 'dialogue':
      present({ scene: 'Dialogue', modal: 'dialogue', data: { id: event.id } });
      break;
    case 'benighted':
      present({ scene: 'Benighted', modal: 'benighted', data: { crag: event.crag } });
      flash(t('flash_benighted', { n: event.warmthLost }));
      break;
    case 'partner_hired':
      flash(t('flash_partner_hired', { name: npcName(event.npc).toUpperCase() }));
      break;
    case 'loan_started':
      flash(t('flash_loan_started', { item: itemName(event.item).toUpperCase(), day: event.dueDay }));
      break;
    case 'loan_returned':
      flash(t('flash_loan_returned', { item: itemName(event.item).toUpperCase() }));
      break;
    case 'loan_overdue':
      flash(t('flash_loan_overdue', { name: npcName(event.npc).toUpperCase(), item: itemName(event.item).toUpperCase() }));
      break;
    case 'camp_changed':
      flash(t(`flash_camp_${event.camp}`));
      break;
    case 'climbed':
      // The climb plays first; a benighted night, if any, follows it in the queue.
      present({ scene: 'Climb', modal: 'climb', data: { crag: event.crag, raiders: cragRaiders } });
      if (event.skillGained > 0) flash(t('flash_skill_gain', { n: Math.round(event.skillGained) }));
      break;
    case 'wall_started':
      present({ scene: 'Wall', modal: 'wall' });
      flash(t('flash_wall_started', { wall: wallName(event.wall).toUpperCase() }));
      break;
    case 'pitch_done':
      if (event.lost) {
        flash(t('flash_item_lost', { n: 1, item: itemName(event.lost).toUpperCase() }));
      }
      break;
    case 'crux_start':
      presentNow({ scene: 'Crux', modal: 'crux', data: event });
      break;
    case 'crux_over':
      if (!event.success) {
        if (event.bigFall) flash(t('flash_big_fall'));
        else flash(t('flash_crux_fall', { n: 1 }));
      }
      break;
    case 'bivy':
      flash(t('flash_night_cold', { n: event.warmthLost }));
      if (event.missing.food > 0) flash(t('flash_bivy_missing_food', { n: 25 * event.missing.food }));
      if (event.missing.water > 0) flash(t('flash_bivy_missing_water', { n: 10 * event.missing.water }));
      break;
    case 'chase_over': {
      const threat = threats.find(candidate => candidate.id === event.threat);
      const text = event.success ? threat?.escapeText ?? t('chase_escaped') : threat?.caughtText ?? t('chase_caught');
      flash(text);
      break;
    }
    case 'chase_start':
      presentNow({ scene: 'Chase', modal: 'chase', data: { threat: event.threat, difficulty: event.difficulty, length: event.length } });
      break;
    case 'run_over':
      // Shown after anything already waiting, like the chase that ended the run.
      present({ scene: 'End', modal: 'end', data: { cause: event.cause, state } });
      break;
    default:
      break;
  }
}

// A run can open with a dialogue (the area's intro: waking up in Camp 4).
export function presentIntro(state: GameState): void {
  if (state.introDialogue) present({ scene: 'Dialogue', modal: 'dialogue', data: { id: state.introDialogue } });
}

export function installEventRouter(): void {
  onSimEvents((events, state, newRun) => {
    if (newRun) {
      presentIntro(state);
      return;
    }
    // Moving food into or out of the bear box, or losing it to a raid, has its own message;
    // the plain "-2 TOP RAMEN" that comes with it would only repeat it.
    const quiet = new Set<string>();
    for (const event of events) {
      if (event.type === 'stashed' || event.type === 'unstashed' || event.type === 'raid') quiet.add(event.item);
      if (event.type === 'packed' || event.type === 'unpacked') quiet.add(event.item);
      if (event.type === 'found' && event.item) quiet.add(event.item);
    }
    const cragRaiders = events.flatMap(event => (event.type === 'raid' && event.at === 'crag' ? [event.by] : []));
    for (const event of events) handle(event, state, quiet, cragRaiders);
  });
}
