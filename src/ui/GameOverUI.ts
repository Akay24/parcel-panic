import Phaser from 'phaser';
import { GAME_CONSTANTS, MistakeReason, PALETTE } from '../config/constants';
import { formatScore, getTextResolution } from '../utils/helpers';
import { createArcadeButton } from './MainMenu';

export interface GameOverStats {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  highestCombo: number;
  sortedCount: number;
  mistakes: number;
  reason: MistakeReason | null;
}

function getReasonLabel(reason: MistakeReason | null): string {
  switch (reason) {
    case 'WRONG_BIN':
      return 'Too many wrong sorting routes';
    case 'MISSED':
      return 'Too many missed parcels fell off the belt';
    case 'FRAGILE_DROPPED':
      return 'Fragile parcel mishandled';
    default:
      return 'Mistake limit reached';
  }
}

export function buildGameOverCard(
  scene: Phaser.Scene,
  width: number,
  height: number,
  stats: GameOverStats,
  callbacks: {
    onRestart: () => void;
    onMenu: () => void;
  }
): Phaser.GameObjects.Container {
  const cardW = Math.min(460, Math.max(300, width - 36));
  const cardH = Math.min(470, Math.max(390, height - 48));
  const cx = width / 2;
  const cy = height / 2;

  const root = scene.add.container(cx, cy);

  const bg = scene.add.graphics();
  bg.fillStyle(0x000000, 0.5);
  bg.fillRoundedRect(-cardW / 2, -cardH / 2 + 10, cardW, cardH, 22);
  bg.fillStyle(PALETTE.bgPanel, 0.98);
  bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 22);
  bg.lineStyle(2, stats.isNewBest ? PALETTE.amber : PALETTE.borderBright, 0.95);
  bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 22);
  root.add(bg);

  const res = getTextResolution();
  const title = scene.add
    .text(0, -cardH / 2 + 44, 'SHIFT OVER', {
      fontFamily: GAME_CONSTANTS.FONT_FAMILY,
      fontSize: cardW < 360 ? '28px' : '34px',
      fontStyle: 'bold',
      color: '#f8fafc',
      letterSpacing: 2,
    })
    .setOrigin(0.5)
    .setResolution(res);

  const subtitle = scene.add
    .text(0, -cardH / 2 + 80, getReasonLabel(stats.reason), {
      fontFamily: GAME_CONSTANTS.FONT_FAMILY,
      fontSize: '13px',
      color: '#fda4af',
    })
    .setOrigin(0.5)
    .setResolution(res);

  const scoreLabel = scene.add
    .text(0, -cardH / 2 + 118, 'FINAL SCORE', {
      fontFamily: GAME_CONSTANTS.FONT_FAMILY,
      fontSize: '11px',
      fontStyle: 'bold',
      color: PALETTE.textMuted,
      letterSpacing: 2,
    })
    .setOrigin(0.5)
    .setResolution(res);

  const scoreValue = scene.add
    .text(0, -cardH / 2 + 152, formatScore(stats.score), {
      fontFamily: GAME_CONSTANTS.FONT_FAMILY,
      fontSize: '42px',
      fontStyle: 'bold',
      color: stats.isNewBest ? '#fcd34d' : '#f8fafc',
    })
    .setOrigin(0.5)
    .setResolution(res);

  root.add([title, subtitle, scoreLabel, scoreValue]);

  if (stats.isNewBest) {
    const newBest = scene.add
      .text(0, -cardH / 2 + 190, '★ NEW BEST SCORE ★', {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#0b1020',
        backgroundColor: '#fcd34d',
        padding: { x: 10, y: 3 },
      })
      .setOrigin(0.5);
    root.add(newBest);
  }

  // Stats grid
  const statsY = -cardH / 2 + (stats.isNewBest ? 238 : 224);
  const statItems = [
    { label: 'BEST', value: formatScore(stats.bestScore) },
    { label: 'SORTED', value: String(stats.sortedCount) },
    { label: 'MAX COMBO', value: `×${Math.max(1, stats.highestCombo)}` },
    { label: 'MISTAKES', value: String(stats.mistakes) },
  ];

  const colW = (cardW - 48) / 2;
  statItems.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = -colW / 2 + col * colW;
    const sy = statsY + row * 48;

    const lbl = scene.add
      .text(sx, sy - 9, item.label, {
        fontFamily: GAME_CONSTANTS.FONT_FAMILY,
        fontSize: '10px',
        fontStyle: 'bold',
        color: PALETTE.textMuted,
        letterSpacing: 1.5,
      })
      .setOrigin(0.5);

    const val = scene.add
      .text(sx, sy + 11, item.value, {
        fontFamily: GAME_CONSTANTS.MONO_FAMILY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: PALETTE.textPrimary,
      })
      .setOrigin(0.5);

    root.add([lbl, val]);
  });

  const btnW = Math.min(280, cardW - 64);
  const restartBtn = createArcadeButton(scene, 0, cardH / 2 - 98, {
    width: btnW,
    height: 48,
    label: 'PLAY AGAIN',
    fillColor: PALETTE.amber,
    hoverColor: 0xfbbf24,
    textColor: '#0b1020',
    onClick: callbacks.onRestart,
  });

  const menuBtn = createArcadeButton(scene, 0, cardH / 2 - 42, {
    width: btnW,
    height: 42,
    label: 'MAIN MENU',
    fillColor: 0x1e293b,
    hoverColor: 0x334155,
    textColor: '#e2e8f0',
    borderColor: 0x475569,
    fontSize: 15,
    onClick: callbacks.onMenu,
  });

  root.add([restartBtn, menuBtn]);
  return root;
}
