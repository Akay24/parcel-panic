import { test, expect, Page } from '@playwright/test';

interface DebugState {
  state: 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
  score: number;
  sortedCount: number;
  mistakes: number;
  targetColor: 'red' | 'blue' | 'yellow' | 'green' | null;
}

async function getDebug(page: Page): Promise<DebugState> {
  return page.evaluate(() => {
    const w = window as unknown as { __PARCEL_PANIC__: DebugState };
    return w.__PARCEL_PANIC__;
  });
}

test.describe('Parcel Panic: Mobile Portrait Touch Layout', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 900, 'Mobile portrait test');

  test('renders 2x2 touch bins and accepts tap sorting without scrolling', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => {
      const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
      return w.__PARCEL_PANIC__?.state === 'MENU';
    }, { timeout: 15_000 });

    const box = await page.locator('canvas').boundingBox();
    expect(box).not.toBeNull();
    await page.screenshot({ path: 'docs/screenshots/menu-mobile.png' });

    const isNarrow = box!.width < 480;
    const titleY = Math.max(108, box!.height * 0.22);
    const btnStartY = Math.max(titleY + (isNarrow ? 118 : 138), box!.height * 0.44);

    // Tap Play button
    await page.tap('canvas', {
      position: { x: box!.width / 2, y: btnStartY },
    });

    await page.waitForFunction(() => {
      const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
      return w.__PARCEL_PANIC__?.state === 'PLAYING';
    }, { timeout: 10_000 });

    await page.waitForTimeout(600);
    await page.screenshot({ path: 'docs/screenshots/gameplay-mobile.png' });

    // Compute approximate 2x2 bin centers matching computeLayout()
    const safeW = box!.width;
    const safeH = box!.height;
    const gridTop = Math.round(safeH * 0.54);
    const gridBottom = Math.round(safeH - Math.max(18, safeH * 0.03));
    const padX = Math.round(Math.max(14, safeW * 0.04));
    const gap = Math.round(Math.max(12, safeW * 0.03));
    const binW = Math.floor((safeW - padX * 2 - gap) / 2);
    const binH = Math.floor(Math.min(165, Math.max(92, (gridBottom - gridTop - gap) / 2)));
    const totalGridH = binH * 2 + gap;
    const startY = gridTop + Math.max(0, Math.floor((gridBottom - gridTop - totalGridH) / 2));

    const binCenters = {
      red: { x: padX + binW / 2, y: startY + binH / 2 },
      blue: { x: padX + binW + gap + binW / 2, y: startY + binH / 2 },
      yellow: { x: padX + binW / 2, y: startY + binH + gap + binH / 2 },
      green: { x: padX + binW + gap + binW / 2, y: startY + binH + gap + binH / 2 },
    };

    const st = await getDebug(page);
    expect(st.targetColor).not.toBeNull();
    const pos = binCenters[st.targetColor!];
    await page.tap('canvas', { position: pos });
    await page.waitForTimeout(200);

    const after = await getDebug(page);
    expect(after.sortedCount).toBeGreaterThanOrEqual(1);
    expect(after.score).toBeGreaterThan(0);

    // Ensure no browser scroll occurred
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
  });
});
