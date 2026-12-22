import Phaser from 'phaser';
import { GAME_CONSTANTS, PALETTE } from '../config/constants';

export interface ButtonOptions {
  width: number;
  height: number;
  label: string;
  fillColor?: number;
  hoverColor?: number;
  textColor?: string;
  borderColor?: number;
  fontSize?: number;
  onClick: () => void;
}

export function createArcadeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  opts: ButtonOptions
): Phaser.GameObjects.Container {
  const {
    width,
    height,
    label,
    fillColor = PALETTE.amber,
    hoverColor = 0xfbbf24,
    textColor = '#0b1020',
    borderColor = 0xfde68a,
    fontSize = 17,
    onClick,
  } = opts;

  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const radius = Math.min(14, height * 0.28);

  const draw = (fill: number, pressed = false) => {
    bg.clear();
    // Shadow
    if (!pressed) {
      bg.fillStyle(0x000000, 0.42);
      bg.fillRoundedRect(-width / 2, -height / 2 + 5, width, height, radius);
    }
    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-width / 2, -height / 2 + (pressed ? 2 : 0), width, height, radius);
    bg.lineStyle(2, borderColor, 0.72);
    bg.strokeRoundedRect(-width / 2, -height / 2 + (pressed ? 2 : 0), width, height, radius);
  };

  draw(fillColor);

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: GAME_CONSTANTS.FONT_FAMILY,
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color: textColor,
      letterSpacing: 1,
    })
    .setOrigin(0.5);

  const zone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
  zone.on('pointerover', () => {
    draw(hoverColor);
    scene.tweens.add({ targets: container, scaleX: 1.03, scaleY: 1.03, duration: 90 });
  });
  zone.on('pointerout', () => {
    draw(fillColor);
    scene.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 90 });
  });
  zone.on('pointerdown', () => {
    draw(hoverColor, true);
    text.setY(2);
  });
  zone.on('pointerup', () => {
    draw(hoverColor);
    text.setY(0);
    onClick();
  });

  container.add([bg, text, zone]);
  return container;
}

/**
 * Draws a sleek dark warehouse backdrop with subtle industrial grid,
 * overhead ceiling beams, and warm spotlight cones.
 */
export function drawWarehouseBackdrop(
  g: Phaser.GameObjects.Graphics,
  width: number,
  height: number
): void {
  g.clear();

  // Base deep navy fill
  g.fillStyle(PALETTE.bgDeep, 1);
  g.fillRect(0, 0, width, height);

  // Subtle architectural panel grid
  g.lineStyle(1, 0x1a2642, 0.55);
  const gridSize = 64;
  for (let x = 0; x < width; x += gridSize) {
    g.lineBetween(x, 0, x, height);
  }
  for (let y = 0; y < height; y += gridSize) {
    g.lineBetween(0, y, width, y);
  }

  // Horizon warehouse shelf silhouettes
  const shelfY = height * 0.23;
  g.fillStyle(0x10192e, 0.85);
  g.fillRect(0, shelfY, width, 16);
  g.fillRect(0, shelfY + 54, width, 12);

  // Overhead warm spotlight cones
  const spots = [width * 0.25, width * 0.55, width * 0.82];
  for (const sx of spots) {
    g.fillStyle(PALETTE.amber, 0.032);
    g.fillTriangle(sx - 18, 0, sx + 18, 0, sx + 170, height * 0.72);
    g.fillTriangle(sx - 18, 0, sx - 170, height * 0.72, sx + 170, height * 0.72);

    // Light fixture bar
    g.fillStyle(0x334155, 0.9);
    g.fillRoundedRect(sx - 28, 0, 56, 7, 3);
    g.fillStyle(PALETTE.amberLight, 0.5);
    g.fillRect(sx - 18, 5, 36, 3);
  }

  // Bottom floor apron shading
  g.fillStyle(0x070c18, 0.55);
  g.fillRect(0, height * 0.68, width, height * 0.32);
}
