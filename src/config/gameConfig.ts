import Phaser from 'phaser';
import { PALETTE } from './constants';

export interface ResponsiveLayout {
  width: number;
  height: number;
  isPortrait: boolean;
  isCompact: boolean;
  hudHeight: number;
  beltStartX: number;
  beltEndX: number;
  beltY: number;
  beltHeight: number;
  beltLength: number;
  packageSize: number;
  binRects: Array<{ x: number; y: number; w: number; h: number }>;
  scaleFactor: number;
}

/**
 * Computes responsive positions for the conveyor, HUD, and sorting bins
 * across desktop landscape, tablet, and mobile portrait viewports.
 */
export function computeLayout(width: number, height: number): ResponsiveLayout {
  const safeW = Math.max(320, width);
  const safeH = Math.max(360, height);
  const isPortrait = safeH > safeW * 1.05;
  const isCompact = safeW < 760 || safeH < 520;
  const scaleFactor = Math.min(1.25, Math.max(0.72, Math.min(safeW / 1280, safeH / 720)));

  if (isPortrait) {
    const hudHeight = Math.round(Math.min(104, Math.max(82, safeH * 0.125)));
    const beltY = Math.round(safeH * 0.34);
    const beltHeight = Math.round(Math.min(118, Math.max(82, safeW * 0.24)));
    const beltStartX = -20;
    const beltEndX = Math.round(safeW * 0.88);
    const packageSize = Math.round(Math.min(82, Math.max(58, beltHeight * 0.78)));

    const gridTop = Math.round(safeH * 0.54);
    const gridBottom = Math.round(safeH - Math.max(18, safeH * 0.03));
    const padX = Math.round(Math.max(14, safeW * 0.04));
    const gap = Math.round(Math.max(12, safeW * 0.03));
    const availW = safeW - padX * 2 - gap;
    const availH = gridBottom - gridTop - gap;
    const binW = Math.floor(availW / 2);
    const binH = Math.floor(Math.min(165, Math.max(92, availH / 2)));
    const totalGridH = binH * 2 + gap;
    const startY = gridTop + Math.max(0, Math.floor((gridBottom - gridTop - totalGridH) / 2));

    const binRects = [
      { x: padX, y: startY, w: binW, h: binH },
      { x: padX + binW + gap, y: startY, w: binW, h: binH },
      { x: padX, y: startY + binH + gap, w: binW, h: binH },
      { x: padX + binW + gap, y: startY + binH + gap, w: binW, h: binH },
    ];

    return {
      width: safeW,
      height: safeH,
      isPortrait,
      isCompact,
      hudHeight,
      beltStartX,
      beltEndX,
      beltY,
      beltHeight,
      beltLength: beltEndX - beltStartX,
      packageSize,
      binRects,
      scaleFactor,
    };
  }

  // Landscape layout (desktop / tablet / landscape phone)
  const hudHeight = Math.round(Math.min(80, Math.max(58, safeH * 0.115)));
  const beltY = Math.round(safeH * 0.44);
  const beltHeight = Math.round(Math.min(132, Math.max(82, safeH * 0.185)));
  const beltStartX = -24;
  const beltEndX = Math.round(safeW * 0.84);
  const packageSize = Math.round(Math.min(92, Math.max(56, beltHeight * 0.74)));

  const padX = Math.round(Math.max(24, safeW * 0.055));
  const gap = Math.round(Math.max(12, safeW * 0.018));
  const binCount = 4;
  const binW = Math.floor((safeW - padX * 2 - gap * (binCount - 1)) / binCount);
  const binH = Math.round(Math.min(148, Math.max(92, safeH * 0.22)));
  const binY = Math.round(safeH - binH - Math.max(22, safeH * 0.045));

  const binRects = Array.from({ length: binCount }, (_, i) => ({
    x: padX + i * (binW + gap),
    y: binY,
    w: binW,
    h: binH,
  }));

  return {
    width: safeW,
    height: safeH,
    isPortrait,
    isCompact,
    hudHeight,
    beltStartX,
    beltEndX,
    beltY,
    beltHeight,
    beltLength: beltEndX - beltStartX,
    packageSize,
    binRects,
    scaleFactor,
  };
}

export function createPhaserConfig(
  parent: string,
  scenes: Phaser.Types.Scenes.SceneType[]
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: PALETTE.bgDeep,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: false,
      powerPreference: 'high-performance',
    },
    input: {
      activePointers: 3,
      touch: {
        capture: true,
      },
    },
    fps: {
      target: 60,
      smoothStep: true,
    },
    scene: scenes,
  };
}
