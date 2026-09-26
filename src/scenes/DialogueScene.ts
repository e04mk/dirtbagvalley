// The dialogue runner: one text box at the bottom of the world with the speaker's name, up to
// four lines of text and numbered choices. Used for looks (one node) and conversations.

import Phaser from 'phaser';
import { playDialogueLine } from '../engine/audio/voiceLines';
import { dialogues, npcs } from '../data';
import type { Dialogue, DialogueChoice, DialogueNode } from '../data';
import { checkCondition } from '../sim';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { moveSelection, readListChoice } from '../engine/listInput';
import { setConversationWith } from '../engine/people';
import { setListView } from '../engine/listView';
import { COLORS } from '../engine/colors';
import { addText, setTextColor, CHAR_HEIGHT } from '../engine/font';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';
import { drawBox } from '../ui/box';
import { wrapText } from '../ui/wrap';
import { t } from '../ui/strings';

export type DialogueData = { id: string };

const MAX_TEXT_LINES = 4;
const LINE_HEIGHT = CHAR_HEIGHT + 1;
const PADDING = 4;

export class DialogueScene extends Phaser.Scene {
  private dialogue: Dialogue | undefined;
  private choices: DialogueChoice[] = [];
  private selected = 0;
  private objects: Phaser.GameObjects.GameObject[] = [];
  private choiceLabels: Phaser.GameObjects.BitmapText[] = [];
  private selection!: Phaser.GameObjects.Graphics;
  private choiceTop = 0;
  private talkerId: string | null = null;   // the person you're talking with, for hire/borrow

  constructor() {
    super('Dialogue');
  }

  create(data: DialogueData): void {
    this.dialogue = dialogues.find(candidate => candidate.id === data.id);
    if (!this.dialogue || !this.dialogue.nodes.start) {
      // A missing dialogue is a content bug; say so on screen rather than freezing.
      console.warn(`Dialogue not found: ${data.id}`);
      this.close();
      return;
    }
    const talker = Object.values(this.dialogue.nodes).find(node => node.speaker !== 'player');
    this.talkerId = talker ? talker.speaker : null;
    setConversationWith(this.talkerId);
    this.showNode(this.dialogue.nodes.start, 'start');
  }

  update(): void {
    if (!this.dialogue) return;
    const count = this.choices.length;
    if (count === 0) {
      // No choices: E (or Esc) closes the box.
      const choice = readListChoice(0, 1);
      if (choice.kind !== 'none') this.close();
      return;
    }
    this.selected = moveSelection(this.selected, count);
    this.drawSelection();
    const choice = readListChoice(this.selected, count);
    if (choice.kind === 'cancel') this.close();
    if (choice.kind === 'picked') this.pick(this.choices[choice.index]);
  }

  private pick(choice: DialogueChoice): void {
    if (choice.effect) act({ type: 'effect', effect: choice.effect });
    // Hire them, borrow from them or give back: a sim action with this person. If the sim says
    // no, the reason pops up and the talk ends, rather than going on as if it worked.
    if (choice.sim && this.talkerId) {
      const events = act({ ...choice.sim, npc: this.talkerId });
      if (events.some(event => event.type === 'rejected')) {
        this.close();
        return;
      }
    }
    const next = choice.next === 'end' ? undefined : this.dialogue!.nodes[choice.next];
    if (next) this.showNode(next, choice.next);
    else this.close();
  }

  private showNode(node: DialogueNode, nodeKey: string): void {
    // The one voiced exclamation that opens a conversation (TASK 3.13); the rest is text.
    if (node.say) {
      const gender = node.speaker === 'player' ? currentState().player.gender : null;
      playDialogueLine(this.dialogue!.id, nodeKey, node.say, gender);
    }
    for (const object of this.objects) object.destroy();
    this.objects = [];
    const state = currentState();
    this.choices = (node.choices ?? []).filter(choice => checkCondition(state, choice.when));
    this.selected = 0;

    const lines = wrapText(node.text).slice(0, MAX_TEXT_LINES);
    const choiceLines = this.choices.map((choice, i) => `${i + 1}. ${choice.text}`);
    const rows = 1 + lines.length + choiceLines.length;
    const height = rows * LINE_HEIGHT + PADDING * 2 + (choiceLines.length > 0 ? 3 : 0);
    const top = WORLD_HEIGHT - height - 1;

    const frame = this.add.graphics();
    drawBox(frame, 0, top, SCREEN_WIDTH, height);
    this.selection = this.add.graphics();
    this.objects.push(frame, this.selection);
    this.objects.push(addText(this, PADDING, top + PADDING, this.speakerName(node.speaker), COLORS.red));
    lines.forEach((line, i) => {
      this.objects.push(addText(this, PADDING, top + PADDING + (i + 1) * LINE_HEIGHT, line, COLORS.black));
    });
    this.choiceTop = top + PADDING + (lines.length + 1) * LINE_HEIGHT + 3;
    this.choiceLabels = choiceLines.map((line, i) => addText(this, PADDING, this.choiceTop + i * LINE_HEIGHT, line, COLORS.black));
    this.objects.push(...this.choiceLabels);
    this.drawSelection();
    setModalHint('dialogue', t(this.choices.length > 0 ? 'hint_dialogue_choice' : 'hint_dialogue_next'));
  }

  private drawSelection(): void {
    this.selection.clear();
    // Only choices make a list; a plain line of text has nothing to pick.
    setListView(this.choices.length > 0 ? { title: '', items: this.choices.map(choice => choice.text), selected: this.selected } : null);
    this.choiceLabels.forEach((label, i) => {
      const selected = i === this.selected;
      if (selected) this.selection.fillStyle(COLORS.black).fillRect(1, this.choiceTop + i * LINE_HEIGHT - 1, SCREEN_WIDTH - 2, LINE_HEIGHT);
      setTextColor(this, label, selected ? COLORS.white : COLORS.black);
    });
  }

  private speakerName(speaker: string): string {
    if (speaker === 'player') return currentState().player.name;
    return npcs.find(npc => npc.id === speaker)?.name ?? speaker;
  }

  private close(): void {
    setListView(null);
    setConversationWith(null);
    closeModal('dialogue');
    this.scene.stop();
  }
}
