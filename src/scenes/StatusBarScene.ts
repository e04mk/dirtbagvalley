// The status bar (320x16 in the middle of the screen). Line 1: money, stat bars and the
// dual score. Line 2: the keys that matter right now, which change with what you're doing.

import Phaser from 'phaser';
import { currentState } from '../engine/session';
import { climber } from '../engine/climber';
import { currentModal, currentModalHint } from '../engine/modal';
import { worldFocus, nearPathExit } from '../engine/worldFocus';
import { setShownHint } from '../engine/statusLine';
import { hasCampBelow } from '../engine/world';
import { addText, textWidth, setTextColor } from '../engine/font';
import { COLORS } from '../engine/colors';
import { SCREEN_WIDTH, STATUS_Y, STATUS_HEIGHT } from '../engine/layout';
import { t, formatMoney } from '../ui/strings';
import { isMuted } from '../engine/audio/audioCore';
import { drawStatBar, drawDirtbagIcon, drawKarmaIcon, STAT_BAR_WIDTH, SCORE_ICON_WIDTH } from '../ui/statusIcons';

// The font's capitals use rows 0-6 of each 8-row cell, so these two lines don't touch.
const LINE_1_Y = STATUS_Y + 1;
const LINE_2_Y = STATUS_Y + 9;
const LEFT = 3;
const RIGHT = SCREEN_WIDTH - 3;

type StatLabel = { key: string; label: Phaser.GameObjects.BitmapText };

// Black on light grey by day, white on black at night (art bible).
type BarTheme = { background: number; ink: number; money: number; faint: number };
const DAY_THEME: BarTheme = { background: COLORS.barGrey, ink: COLORS.black, money: COLORS.darkGreen, faint: COLORS.darkGrey };
const NIGHT_THEME: BarTheme = { background: COLORS.black, ink: COLORS.white, money: COLORS.green, faint: COLORS.lightGrey };

export class StatusBarScene extends Phaser.Scene {
  private shapes!: Phaser.GameObjects.Graphics;
  private money!: Phaser.GameObjects.BitmapText;
  private skillNumber!: Phaser.GameObjects.BitmapText;
  private statLabels: StatLabel[] = [];
  private dirtbag!: Phaser.GameObjects.BitmapText;
  private plus!: Phaser.GameObjects.BitmapText;
  private karma!: Phaser.GameObjects.BitmapText;
  private total!: Phaser.GameObjects.BitmapText;
  private hints!: Phaser.GameObjects.BitmapText;
  private helpHint!: Phaser.GameObjects.BitmapText;
  private goalLabel!: Phaser.GameObjects.BitmapText;
  private theme: BarTheme = DAY_THEME;

  constructor() {
    super('StatusBar');
  }

  create(): void {
    this.shapes = this.add.graphics();
    this.money = addText(this, LEFT, LINE_1_Y, '', COLORS.darkGreen);
    this.skillNumber = addText(this, 0, LINE_1_Y, '', COLORS.darkGreen);
    this.statLabels = ['stat_skill', 'stat_food', 'stat_warmth'].map(key => ({
      key, label: addText(this, 0, LINE_1_Y, t(key), COLORS.black),
    }));
    this.dirtbag = addText(this, 0, LINE_1_Y, '', COLORS.red);
    this.plus = addText(this, 0, LINE_1_Y, '+', COLORS.black);
    this.karma = addText(this, 0, LINE_1_Y, '', COLORS.blue);
    this.total = addText(this, 0, LINE_1_Y, '', COLORS.black);
    this.hints = addText(this, LEFT, LINE_2_Y, '', COLORS.black);
    this.goalLabel = addText(this, 0, LINE_2_Y, '', COLORS.black);
    this.helpHint = addText(this, 0, LINE_2_Y, rightHints(), COLORS.darkGrey);
    this.helpHint.setX(RIGHT - textWidth(this.helpHint.text));
  }

  update(): void {
    const { stats, phase, climb } = currentState();
    this.useTheme(phase === 'night' ? NIGHT_THEME : DAY_THEME);
    this.shapes.clear();
    this.shapes.fillStyle(this.theme.background).fillRect(0, STATUS_Y, SCREEN_WIDTH, STATUS_HEIGHT);

    // [N] MUTE / [N] SOUND flips with the mute key, so the help corner is re-laid out each frame.
    this.helpHint.setText(rightHints());
    this.helpHint.setX(RIGHT - textWidth(this.helpHint.text));

    // Goal indicator on line 2 (shown when no modal overlay is taking the status bar)
    const helpX = RIGHT - textWidth(this.helpHint.text);
    const showGoal = currentModal() === null && climb.goalRouteId !== null;
    if (showGoal) {
      this.goalLabel.setText(t('status_goal', { wall: wallShortName(climb.goalRouteId!) })).setVisible(true);
      this.goalLabel.setX(helpX - textWidth(this.goalLabel.text) - 8);
    } else {
      this.goalLabel.setVisible(false);
    }

    // Left side: money, then a label and a little bar for each stat.
    this.money.setText(formatMoney(stats.money));
    let x = LEFT + textWidth(this.money.text) + 6;
    // Hunger counts up to starving, so the FOOD bar shows how full you are.
    const values = [stats.skill, 100 - stats.hunger, stats.warmth];
    const barColors = [COLORS.green, COLORS.orange, COLORS.red];
    this.statLabels.forEach((stat, i) => {
      stat.label.setPosition(x, LINE_1_Y);
      x += textWidth(stat.label.text) + 2;
      drawStatBar(this.shapes, x, LINE_1_Y + 1, values[i], barColors[i]);
      x += STAT_BAR_WIDTH + 4;
      // Skill also shows as a number, so a send's "+4" is visible after the pop-up is gone.
      if (i === 0) {
        this.skillNumber.setText(String(Math.round(stats.skill))).setX(x - 2);
        x += textWidth(this.skillNumber.text) + 4;
      }
    });

    this.layoutScore(stats.dirtbag, stats.karma);
    this.hints.setText(this.currentHints());
    const goalStr = climb.goalRouteId ? t('status_goal', { wall: wallShortName(climb.goalRouteId) }) : '';
    setShownHint(goalStr ? `${this.hints.text}  ${goalStr}` : this.hints.text);
    this.helpHint.setVisible(currentModal() === null);
  }

  // Recolours the text only when day turns to night or back, not every frame.
  private useTheme(theme: BarTheme): void {
    if (theme === this.theme) return;
    this.theme = theme;
    setTextColor(this, this.money, theme.money);
    setTextColor(this, this.skillNumber, theme.money);
    for (const stat of this.statLabels) setTextColor(this, stat.label, theme.ink);
    for (const label of [this.plus, this.total, this.hints, this.goalLabel]) setTextColor(this, label, theme.ink);
    setTextColor(this, this.helpHint, theme.faint);
  }

  // Right side, like the remake: [devil] 12 + [halo] 4 = 16, laid out from the right edge.
  private layoutScore(dirtbag: number, karma: number): void {
    this.dirtbag.setText(String(dirtbag));
    this.karma.setText(String(karma));
    this.total.setText(`= ${dirtbag + karma}`);
    let x = RIGHT - textWidth(this.total.text);
    this.total.setX(x);
    x -= 6 + textWidth(this.karma.text);
    this.karma.setX(x);
    x -= SCORE_ICON_WIDTH + 1;
    drawKarmaIcon(this.shapes, x, LINE_1_Y);
    x -= 6 + textWidth('+');
    this.plus.setX(x);
    x -= 6 + textWidth(this.dirtbag.text);
    this.dirtbag.setX(x);
    x -= SCORE_ICON_WIDTH + 1;
    drawDirtbagIcon(this.shapes, x, LINE_1_Y);
  }

  // The key-hint line always matches what the keys would do right now.
  private currentHints(): string {
    // An open overlay (menu, dialogue, pack...) says its own keys.
    if (currentModal() !== null) return currentModalHint();
    if (climber.place !== 'world' && climber.place !== 'strip') return '';
    const focus = worldFocus();
    // [M] MAP is always there in the world: it's the only way to reach other places. Then
    // [E] with a name, shortened if needed, then the rest if there is still room.
    const rightBound = this.goalLabel.visible
      ? this.goalLabel.x - 6
      : this.helpHint.x - 6;
    const room = Math.floor((rightBound - LEFT) / 6);
    const hints = [t('hint_walk'), climber.place === 'strip' ? t('hint_camp_up') : t('hint_map')];
    const path = climber.place === 'world' ? nearPathExit() : null;
    if (path) hints.push(t(path.side === 'up' ? 'hint_enter' : 'hint_go_down'));
    if (focus) hints.push(this.actHint(focus.name, focus.verb, room - hints.join('  ').length - 2));
    const extras: string[] = [];
    // DOWN into your camp, unless DOWN is taking a ▼ path right here.
    if (climber.place === 'world' && hasCampBelow(currentState()) && path?.side !== 'down') extras.push(t('hint_camp_down'));
    extras.push(t('hint_jump'));
    for (const hint of extras) {
      if ([...hints, hint].join('  ').length <= room) hints.push(hint);
    }
    return hints.join('  ');
  }

  // "[E] SUNNYSIDE WALK-IN SIGN" when it fits. Otherwise just what E does ("[E] LOOK", or
  // "[E] MENU" for several choices): the name is already on the tag above the thing.
  private actHint(name: string, verb: string, maxLength: number): string {
    const full = t('hint_act', { label: name.toUpperCase() });
    return full.length <= maxLength ? full : t('hint_act', { label: verb.toUpperCase() });
  }
}

// The grey corner on the right of line 2: the mute key and help.
function rightHints(): string {
  return `${t(isMuted() ? 'hint_sound_on' : 'hint_sound_off')}  ${t('hint_help')}`;
}

function wallShortName(id: string): string {
  switch (id) {
    case 'column': return 'COLUMN';
    case 'half_dome': return 'HALF DOME';
    case 'nose': return 'THE NOSE';
    case 'zodiac': return 'ZODIAC';
    case 'sea': return 'SEA OF DREAMS';
    default: return id.toUpperCase();
  }
}
