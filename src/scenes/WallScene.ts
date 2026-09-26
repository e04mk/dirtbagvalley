// The big-wall topo screen (TASK 3.10, contracts M3): displays the wall topo, pitches,
// crux marks, bivy ledges, and the climber and haul bag moving up. E climbs, B bivies, Esc bails.

import Phaser from 'phaser';
import { walls, npcs } from '../data';
import type { Wall } from '../data';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint, currentModal } from '../engine/modal';
import { wasPressed } from '../engine/input';
import { hasGfx } from '../engine/gfx';
import { COLORS } from '../engine/colors';
import { addText } from '../engine/font';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';
import { drawRaisedBox } from '../ui/box';
import { wrapText } from '../ui/wrap';
import { t } from '../ui/strings';

const TOPO_X = 10;
const TOPO_Y = 6;
const TOPO_W = 120;
const TOPO_H = WORLD_HEIGHT - 12; // 156 px

const INFO_X = 138;
const INFO_Y = 6;
const INFO_W = SCREEN_WIDTH - INFO_X - 10; // 172 px
const INFO_H = WORLD_HEIGHT - 12;

export class WallScene extends Phaser.Scene {
  private bailing = false;
  private graphics!: Phaser.GameObjects.Graphics;
  private objects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Wall');
  }

  create(): void {
    this.bailing = false;
    this.graphics = this.add.graphics();
    this.redraw();
    setModalHint('wall', t('hint_wall_keys'));
  }

  update(): void {
    const state = currentState();
    if (state.wall === null) {
      this.close();
      return;
    }
    if (currentModal() !== 'wall') return;

    if (this.bailing) {
      if (wasPressed('act')) {
        act({ type: 'bail' });
        this.close();
        return;
      }
      if (wasPressed('pause')) {
        this.bailing = false;
        this.redraw();
        return;
      }
      return;
    }

    if (wasPressed('pause')) {
      this.bailing = true;
      this.redraw();
      return;
    }

    if (wasPressed('act')) {
      act({ type: 'climb_pitch' });
      this.redraw();
      return;
    }

    if (wasPressed('bivy')) {
      act({ type: 'bivy' });
      this.redraw();
      return;
    }
  }

  private clean(): void {
    for (const obj of this.objects) obj.destroy();
    this.objects = [];
    this.graphics.clear();
  }

  private redraw(): void {
    this.clean();
    const state = currentState();
    if (state.wall === null) return;

    const wall = walls.find(w => w.id === state.wall!.wallId);
    if (!wall) return;

    // Draw topo frame
    drawRaisedBox(this.graphics, TOPO_X, TOPO_Y, TOPO_W, TOPO_H);
    // Draw info panel frame
    drawRaisedBox(this.graphics, INFO_X, INFO_Y, INFO_W, INFO_H);

    this.drawTopo(wall, state.wall.pitch);
    this.drawInfo(wall, state);

    if (this.bailing) {
      this.drawBailConfirm();
    }
  }

  private drawTopo(wall: Wall, currentPitch: number): void {
    const totalPitches = wall.pitches.length;
    const topoArtKey = `topo_${wall.id}`;
    if (hasGfx(this, topoArtKey)) {
      this.objects.push(this.add.image(TOPO_X + TOPO_W / 2, TOPO_Y + TOPO_H / 2, topoArtKey));
    } else {
      // Procedural rock topo background
      this.graphics.fillStyle(COLORS.darkGrey).fillRect(TOPO_X + 2, TOPO_Y + 2, TOPO_W - 4, TOPO_H - 4);
      this.graphics.fillStyle(COLORS.midGrey).fillRect(TOPO_X + 16, TOPO_Y + 10, TOPO_W - 32, TOPO_H - 20);
    }

    // Climbing route line
    const routeX = TOPO_X + TOPO_W / 2;
    const startY = TOPO_Y + TOPO_H - 18;
    const endY = TOPO_Y + 16;

    this.graphics.lineStyle(1, COLORS.black);
    this.graphics.lineBetween(routeX, startY, routeX, endY);

    // Pitches & features
    wall.pitches.forEach((p, idx) => {
      const frac = idx / Math.max(1, totalPitches - 1);
      const py = Math.round(startY - frac * (startY - endY));

      // Ledge mark
      if (p.ledge !== 'none') {
        const ledgeW = p.ledge === 'bivy' ? 24 : 14;
        this.graphics.fillStyle(COLORS.orange).fillRect(routeX - ledgeW / 2, py - 1, ledgeW, 3);
      }

      // Pitch tick
      this.graphics.fillStyle(COLORS.black).fillRect(routeX - 4, py, 9, 1);

      // Crux mark
      if (p.crux) {
        this.objects.push(addText(this, routeX + 7, py - 4, '*', COLORS.red));
      }
    });

    // Climber & Haul bag at current pitch
    const climberFrac = Math.min(1, currentPitch / Math.max(1, totalPitches));
    const climberY = Math.round(startY - climberFrac * (startY - endY));

    // Climber
    this.graphics.fillStyle(COLORS.red).fillRect(routeX - 3, climberY - 4, 7, 7);
    this.graphics.fillStyle(COLORS.white).fillRect(routeX - 1, climberY - 2, 3, 3);

    // Haul bag slightly below
    const bagY = Math.min(startY, climberY + 8);
    this.graphics.fillStyle(COLORS.gold).fillRect(routeX - 2, bagY, 5, 5);
  }

  private drawInfo(wall: Wall, state: ReturnType<typeof currentState>): void {
    const climb = state.wall!;
    let y = INFO_Y + 8;

    // Wall Day / Pitch
    const dayText = t('status_wall_day', {
      day: climb.wallDay,
      pitch: Math.min(climb.pitch + 1, wall.pitches.length),
      total: wall.pitches.length,
    });
    this.objects.push(addText(this, INFO_X + 6, y, dayText, COLORS.red));
    y += 13;

    // Wall Name
    this.objects.push(addText(this, INFO_X + 6, y, wall.name, COLORS.black));
    y += 12;

    // Partner
    if (climb.partner) {
      const partnerName = npcs.find(n => n.id === climb.partner)?.name ?? climb.partner;
      this.objects.push(addText(this, INFO_X + 6, y, `PARTNER: ${partnerName.toUpperCase()}`, COLORS.blue));
      y += 12;
    }

    // Divider
    this.graphics.fillStyle(COLORS.lightGrey).fillRect(INFO_X + 4, y, INFO_W - 8, 1);
    y += 6;

    // Next Pitch Details
    if (climb.pitch < wall.pitches.length) {
      const p = wall.pitches[climb.pitch];
      this.objects.push(addText(this, INFO_X + 6, y, `NEXT: PITCH ${p.n} (${p.grade})`, COLORS.black));
      y += 11;

      if (p.crux) {
        this.objects.push(addText(this, INFO_X + 6, y, '! CRUX PITCH !', COLORS.red));
        y += 11;
      }

      if (p.ledge !== 'none') {
        const ledgeLabel = p.ledge === 'bivy' ? 'BIVY LEDGE' : 'SMALL LEDGE';
        this.objects.push(addText(this, INFO_X + 6, y, `LEDGE: ${ledgeLabel}`, COLORS.darkGreen));
        y += 11;
      }

      if (p.note) {
        const lines = wrapText(p.note, 26);
        for (const line of lines) {
          this.objects.push(addText(this, INFO_X + 6, y, line, COLORS.darkGrey));
          y += 9;
        }
        y += 4;
      }
    } else {
      this.objects.push(addText(this, INFO_X + 6, y, 'SUMMIT REACHED!', COLORS.darkGreen));
      y += 12;
    }

    // Weather & Phase warning
    if (state.phase === 'night') {
      this.objects.push(addText(this, INFO_X + 6, INFO_Y + INFO_H - 18, 'NIGHT: MUST BIVY [B]', COLORS.red));
    }
  }

  private drawBailConfirm(): void {
    const dialogW = 200;
    const dialogH = 70;
    const dx = Math.round((SCREEN_WIDTH - dialogW) / 2);
    const dy = Math.round((WORLD_HEIGHT - dialogH) / 2);

    this.graphics.fillStyle(COLORS.black).fillRect(dx - 1, dy - 1, dialogW + 2, dialogH + 2);
    drawRaisedBox(this.graphics, dx, dy, dialogW, dialogH);

    this.objects.push(addText(this, dx + 8, dy + 8, t('bail_confirm_title'), COLORS.red));
    this.objects.push(addText(this, dx + 8, dy + 22, t('bail_confirm_text'), COLORS.black));
    this.objects.push(addText(this, dx + 8, dy + 52, t('hint_bail_confirm'), COLORS.blue));
  }

  private close(): void {
    this.clean();
    closeModal('wall');
    this.scene.stop();
  }
}
