// The end of a run: a newspaper clipping or a postcard home, then the score with its story,
// then arcade initials for the high-score table, then the table. E moves on; the last E
// starts a new run.

import Phaser from 'phaser';
import { endings } from '../data';
import type { EndCause, GameState, ScoreBreakdown } from '../sim';
import { score } from '../sim';
import { closeModal } from '../engine/modal';
import { startRun, seedFromClock } from '../engine/session';
import { wasPressed } from '../engine/input';
import { addHighScore, loadHighScores, qualifies } from '../engine/highScores';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../engine/layout';
import { drawBox } from '../ui/box';
import { wrapText } from '../ui/wrap';
import { t, formatMoney } from '../ui/strings';
import { createInitialsEntry } from '../ui/initialsEntry';
import type { InitialsEntry } from '../ui/initialsEntry';
import { resetForNewRun } from '../engine/newRun';
import { setEndStep } from '../engine/endStep';
import type { EndStep } from '../engine/endStep';
import { hasGfx } from '../engine/gfx';
import { endTextBox, endLineHeight } from '../engine/endLayout';
import { pickEndTip } from '../engine/endTip';
import type { TextBox } from '../engine/endLayout';

export type EndData = { cause: EndCause; state: GameState };


const HINT_Y = SCREEN_HEIGHT - 10;
const STORY_LINES = 5;
const TIP_TOP = 158;      // under the story: why the run ended, and one tip
const TIP_LINES = 3;

export class EndScene extends Phaser.Scene {
  private endData!: EndData;
  private breakdown!: ScoreBreakdown;
  private step: EndStep = 'paper';
  private objects: Phaser.GameObjects.GameObject[] = [];
  private initials: InitialsEntry | null = null;
  private placed = -1;

  constructor() {
    super('End');
  }

  create(data: EndData): void {
    this.endData = data;
    this.breakdown = score(data.state);
    this.placed = -1;
    this.showStep('paper');
  }

  update(): void {
    if (this.step === 'initials' && this.initials) {
      if (this.initials.update()) {
        this.saveScore(this.initials.value());
        this.showStep('table');
      }
      return;
    }
    if (!wasPressed('act')) return;
    if (this.step === 'paper') this.showStep('score');
    else if (this.step === 'score') this.showStep(qualifies(this.breakdown.total) ? 'initials' : 'table');
    else if (this.step === 'table') this.newRun();
  }

  private showStep(step: EndStep): void {
    this.step = step;
    setEndStep(step);
    for (const object of this.objects) object.destroy();
    this.objects = [];
    this.initials?.destroy();
    this.initials = null;
    const background = this.add.graphics();
    background.fillStyle(COLORS.black).fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    this.objects.push(background);
    if (step === 'paper') this.drawPaper(background);
    if (step === 'score') this.drawScore(background);
    if (step === 'initials') this.initials = createInitialsEntry(this, SCREEN_HEIGHT / 2 - 20);
    if (step === 'table') this.drawTable(background);
    const hint = t(step === 'initials' ? 'hint_initials' : step === 'table' ? 'hint_new_run' : 'hint_end_next');
    this.text(SCREEN_WIDTH / 2 - textWidth(hint) / 2, HINT_Y, hint, COLORS.lightGrey);
  }

  // The artist's clipping or postcard drawing, with the text set into its text boxes.
  private drawPaper(shapes: Phaser.GameObjects.Graphics): void {
    const ending = endings.find(candidate => candidate.cause === this.endData.cause);
    const screenId = ending?.style === 'postcard' ? 'end_postcard' : 'end_clipping';
    if (hasGfx(this, screenId)) this.objects.push(this.add.image(0, 0, screenId).setOrigin(0, 0));
    else drawBox(shapes, 8, 12, SCREEN_WIDTH - 16, 200, COLORS.cream);
    const state = this.endData.state;
    const values = { name: state.player.name, day: state.day, wall: state.climb.goalRouteId ?? t('end_no_wall') };
    const headline = ending ? t(ending.headlineId, values) : this.endData.cause;
    const body = ending ? t(ending.textId, values) : '';
    const headlineBox = endTextBox(screenId, 'headline') ?? [16, 40, 288, 20];
    const bodyBox = endTextBox(screenId, 'body') ?? [16, 70, 288, 130];
    // A long headline may need a second line; the body then starts a little lower.
    const headlineBottom = this.textInBox(headlineBox, headline, COLORS.red, endLineHeight(screenId, 'headline'), 2);
    const bodyTop = Math.max(bodyBox[1], headlineBottom + 4);
    this.textInBox([bodyBox[0], bodyTop, bodyBox[2], bodyBox[3] - (bodyTop - bodyBox[1])], body, COLORS.black, endLineHeight(screenId, 'body'));
    // The photo caption and the address are written line by line, exactly as in the data.
    if (ending?.captionId) this.fixedLines(screenId, 'caption', t(ending.captionId));
    if (ending?.addressId) this.fixedLines(screenId, 'address', t(ending.addressId));
  }

  private fixedLines(screenId: string, area: string, text: string): void {
    const box = endTextBox(screenId, area);
    if (!box) return;
    const lineHeight = endLineHeight(screenId, area);
    text.split('\n').forEach((line, i) => this.text(box[0], box[1] + i * lineHeight, line, COLORS.black));
  }

  // Wraps text to the box's width and stops at its bottom edge (or after minLines, if more).
  // Single line breaks are the writer's, for a wider box: here they reflow. A blank line
  // stays a paragraph break. Returns the y below the last line.
  private textInBox(box: TextBox, text: string, color: number, lineHeight: number, minLines = 1): number {
    const [x, y, width, height] = box;
    const reflowed = text.split('\n\n').map(paragraph => paragraph.split('\n').join(' ')).join('\n\n');
    const lines = wrapText(reflowed, Math.floor(width / 6));
    const fits = Math.max(minLines, Math.floor(height / lineHeight));
    const shown = lines.slice(0, fits);
    shown.forEach((line, i) => this.text(x, y + i * lineHeight, line, color));
    return y + shown.length * lineHeight;
  }

  private drawScore(shapes: Phaser.GameObjects.Graphics): void {
    drawBox(shapes, 8, 12, SCREEN_WIDTH - 16, 200);
    const title = t('score_title');
    this.text(SCREEN_WIDTH / 2 - textWidth(title) / 2, 20, title, COLORS.red);
    const rows: [string, number, number][] = [
      [t('score_dirtbag'), this.breakdown.dirtbag, COLORS.red],
      [t('score_karma'), this.breakdown.karma, COLORS.blue],
      [t('score_climbing'), this.breakdown.climbing, COLORS.darkGreen],
      [t('score_total'), this.breakdown.total, COLORS.black],
    ];
    rows.forEach(([label, value, color], i) => {
      const y = 38 + i * 11;
      this.text(40, y, label, color);
      const number = String(value);
      this.text(SCREEN_WIDTH - 40 - textWidth(number), y, number, color);
    });
    // Story lines get the count as {n}, and as {money} for the ones that count cents.
    this.breakdown.story.slice(0, STORY_LINES).forEach((line, i) => {
      this.text(40, 96 + i * 11, t(`story_${line.id}`, { n: line.count, money: formatMoney(line.count) }), COLORS.darkGrey);
    });
    this.drawTip();
  }

  // Why the run ended, then one thing to try next time (content's end tips).
  private drawTip(): void {
    this.text(40, TIP_TOP, t(`end_cause_${this.endData.cause}`), COLORS.red);
    const tip = pickEndTip(this.endData.cause, this.endData.state);
    if (!tip) return;
    // The tip's line breaks are for a narrower box; reflow them to this width.
    const lines = wrapText(t(tip.textId).split('\n').join(' '), Math.floor((SCREEN_WIDTH - 80) / 6));
    lines.slice(0, TIP_LINES).forEach((line, i) => this.text(40, TIP_TOP + 11 + i * 11, line, COLORS.darkGreen));
  }

  private drawTable(shapes: Phaser.GameObjects.Graphics): void {
    drawBox(shapes, 8, 12, SCREEN_WIDTH - 16, 200);
    const title = t('highscore_title');
    this.text(SCREEN_WIDTH / 2 - textWidth(title) / 2, 20, title, COLORS.red);
    loadHighScores().forEach((entry, i) => {
      const y = 38 + i * 12;
      const color = i === this.placed ? COLORS.red : COLORS.black;
      this.text(30, y, `${String(i + 1).padStart(2, ' ')}. ${entry.initials}`, color);
      const points = String(entry.score);
      this.text(SCREEN_WIDTH - 30 - textWidth(points), y, points, color);
      this.text(110, y, t(`end_cause_${entry.endCause}`), COLORS.darkGrey);
    });
  }

  private saveScore(initials: string): void {
    const state = this.endData.state;
    this.placed = addHighScore({
      initials,
      score: this.breakdown.total,
      dirtbag: this.breakdown.dirtbag,
      karma: this.breakdown.karma,
      climbing: this.breakdown.climbing,
      wall: state.climb.goalRouteId,
      endCause: this.endData.cause,
      days: state.day,
      seed: state.seed,
      gender: state.player.gender,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  private newRun(): void {
    setEndStep(null);
    closeModal('end');
    this.scene.stop();
    resetForNewRun();
    startRun(seedFromClock());
  }

  private text(x: number, y: number, text: string, color: number): void {
    this.objects.push(addText(this, x, y, text, color));
  }
}
