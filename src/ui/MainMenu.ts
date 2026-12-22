import Phaser from 'phaser';
import { GAME_CONSTANTS, PALETTE } from '../config/constants';
import { getTextResolution } from '../utils/helpers';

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
    const yOff = pressed ? 3 : 0;

    // Grounded drop shadow
    bg.fillStyle(0x000000, pressed ? 0.25 : 0.48);
    bg.fillRoundedRect(-width / 2, -height / 2 + 6, width, height, radius);

    // 3D bottom lip
    if (!pressed) {
      bg.fillStyle(0x000000, 0.34);
      bg.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, radius);
    }

    // Main fill
    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-width / 2, -height / 2 + yOff, width, height, radius);

    // Glossy top specular highlight band
    bg.fillStyle(0xffffff, 0.16);
    bg.fillRoundedRect(
      -width / 2 + 4,
      -height / 2 + yOff + 3,
      width - 8,
      Math.max(8, height * 0.36),
      radius * 0.7
    );

    // Crisp outer rim
    bg.lineStyle(2, borderColor, 0.8);
    bg.strokeRoundedRect(-width / 2, -height / 2 + yOff, width, height, radius);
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
    .setOrigin(0.5)
    .setResolution(getTextResolution());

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
    text.setY(2.5);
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
 * Draws a rich, layered dark-navy industrial night-shift warehouse backdrop:
 * vertical gradient bands, steel roof trusses, lit shelving racks with crate silhouettes,
 * hanging tungsten lamps, floor perspective deck, and hazard station striping.
 */
export function drawWarehouseBackdrop(
  g: Phaser.GameObjects.Graphics,
  width: number,
  height: number
): void {
  g.clear();

  // Layered depth backdrop gradient (top ceiling -> warm horizon -> deep floor)
  g.fillStyle(0x070c18, 1);
  g.fillRect(0, 0, width, height);
  g.fillStyle(0x0c1428, 1);
  g.fillRect(0, height * 0.1, width, height * 0.72);
  g.fillStyle(0x101a33, 0.85);
  g.fillRect(0, height * 0.2, width, height * 0.36);

  // Subtle architectural panel grid
  g.lineStyle(1, 0x223254, 0.42);
  const gridSize = 64;
  for (let x = 0; x < width; x += gridSize) {
    g.lineBetween(x, 0, x, height);
  }
  for (let y = 0; y < height; y += gridSize) {
    g.lineBetween(0, y, width, y);
  }

  // Distant warehouse rack silhouettes with stacked crates & tiny status LEDs
  const rackTop = height * 0.16;
  const rackBottom = height * 0.58;
  const rackW = Math.max(96, Math.min(156, width * 0.12));
  const rackGap = rackW * 0.52;
  for (let rx = 24; rx < width - 20; rx += rackW + rackGap) {
    // Vertical uprights
    g.fillStyle(0x0a1122, 0.85);
    g.fillRect(rx, rackTop, 6, rackBottom - rackTop);
    g.fillRect(rx + rackW - 6, rackTop, 6, rackBottom - rackTop);

    // 3 shelf levels with crate silhouettes
    for (let lvl = 0; lvl < 3; lvl++) {
      const sy = rackTop + lvl * ((rackBottom - rackTop) / 3) + 26;
      g.fillStyle(0x15223d, 0.75);
      g.fillRect(rx, sy, rackW, 7);

      // Silhouetted crates on shelf
      const boxA = Math.min(34, rackW * 0.28);
      g.fillStyle(0x0e182e, 0.9);
      g.fillRoundedRect(rx + 12, sy - 24, boxA, 24, 3);
      g.fillRoundedRect(rx + 18 + boxA, sy - 19, boxA * 0.92, 19, 3);
      if (rackW > 110) {
        g.fillRoundedRect(rx + rackW - boxA - 12, sy - 28, boxA * 0.88, 28, 3);
      }

      // Tiny amber/cyan rack sensor LED
      g.fillStyle(lvl % 2 === 0 ? PALETTE.amber : PALETTE.cyan, 0.35);
      g.fillCircle(rx + rackW - 10, sy + 3.5, 2);
    }
  }

  // Ceiling steel truss beam
  g.fillStyle(0x080e1c, 0.95);
  g.fillRect(0, 0, width, 16);
  g.lineStyle(2, 0x1e2d4c, 0.7);
  g.lineBetween(0, 16, width, 16);

  // Overhead hanging tungsten lamps & layered light cones
  const spots = width < 520 ? [width * 0.28, width * 0.72] : [width * 0.22, width * 0.5, width * 0.78];
  for (const sx of spots) {
    // Wide outer soft cone
    g.fillStyle(PALETTE.amber, 0.025);
    g.fillTriangle(sx - 24, 16, sx + 24, 16, sx + 220, height * 0.78);
    g.fillTriangle(sx - 24, 16, sx - 220, height * 0.78, sx + 220, height * 0.78);

    // Inner focused cone
    g.fillStyle(PALETTE.amberLight, 0.032);
    g.fillTriangle(sx - 14, 16, sx + 14, 16, sx + 115, height * 0.62);
    g.fillTriangle(sx - 14, 16, sx - 115, height * 0.62, sx + 115, height * 0.62);

    // Fixture housing & warm bulb strip
    g.fillStyle(0x1f2d49, 1);
    g.fillRoundedRect(sx - 36, 4, 72, 12, 4);
    g.fillStyle(PALETTE.amberLight, 0.78);
    g.fillRect(sx - 24, 12, 48, 4);
    g.fillStyle(0xfef9c3, 0.2);
    g.fillCircle(sx, 14, 28);
  }

  // Lower station deck shading
  const deckY = height * 0.64;
  g.fillStyle(0x060a14, 0.68);
  g.fillRect(0, deckY, width, height - deckY);

  // Subtle floor divider line + amber industrial trim
  g.fillStyle(0x1b2944, 0.9);
  g.fillRect(0, deckY, width, 4);
  g.fillStyle(PALETTE.amber, 0.25);
  const dashW = 28;
  for (let x = 0; x < width; x += dashW * 2) {
    g.fillRect(x, deckY + 1, dashW, 2);
  }

  // Subtle perspective floor seams
  g.lineStyle(1, 0x17233d, 0.5);
  const cols = 8;
  for (let i = 0; i <= cols; i++) {
    const topX = (i / cols) * width;
    const spread = (topX - width / 2) * 1.38 + width / 2;
    g.lineBetween(topX, deckY + 4, spread, height);
  }
}
