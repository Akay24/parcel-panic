import { test, expect, Page } from '@playwright/test';

interface DebugState {
  state: 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
  score?: number;
  bestScore?: number;
  comboMultiplier?: number;
  streak?: number;
  sortedCount?: number;
  mistakes?: number;
  maxMistakes?: number;
  phase?: number;
  activePackages?: number;
  targetColor?: 'red' | 'blue' | 'yellow' | 'green' | null;
  targetSpecial?: string | null;
  targetTapsRemaining?: number;
  muted?: boolean;
  ruleShiftActive?: boolean;
}

async function getDebug(page: Page): Promise<DebugState | null> {
  return page.evaluate(() => {
    const w = window as unknown as { __PARCEL_PANIC__?: DebugState };
    return w.__PARCEL_PANIC__ ?? null;
  });
}

async function waitForMenu(page: Page) {
  await page.waitForFunction(() => {
    const w = window as unknown as { __PARCEL_PANIC__?: DebugState };
    return w.__PARCEL_PANIC__?.state === 'MENU';
  }, { timeout: 15_000 });
}

test.describe('Parcel Panic: UI & Navigation', () => {
  test('loads cleanly with no console errors or failed local requests', async ({ page }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('requestfailed', (req) => {
      const url = req.url();
      if (url.includes('localhost') || url.includes('127.0.0.1')) {
        failedRequests.push(`${req.method()} ${url} (${req.failure()?.errorText})`);
      }
    });

    await page.goto('/');
    await waitForMenu(page);
    await page.waitForTimeout(450);

    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(280);
    expect(box!.height).toBeGreaterThan(300);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);

    // Save menu screenshot for publishing review on desktop
    if ((page.viewportSize()?.width ?? 0) >= 1000) {
      await page.screenshot({ path: 'docs/screenshots/menu-desktop.png' });
    }
  });

  test('How to Play modal opens and closes cleanly', async ({ page }) => {
    await page.goto('/');
    await waitForMenu(page);
    const box = await page.locator('canvas').boundingBox();
    expect(box).not.toBeNull();

    const cx = box!.x + box!.width / 2;
    const isNarrow = box!.width < 480;
    const titleY = Math.max(108, box!.height * 0.22);
    const btnStartY = Math.max(titleY + (isNarrow ? 118 : 138), box!.height * 0.44);

    // Click HOW TO PLAY button
    await page.mouse.click(cx, box!.y + btnStartY + 66);
    await page.waitForTimeout(250);

    // Screenshot modal on desktop
    if ((page.viewportSize()?.width ?? 0) >= 1000) {
      await page.screenshot({ path: 'docs/screenshots/howto-desktop.png' });
    }

    // Close modal via GOT IT button near bottom of card
    const cardH = Math.min(470, box!.height - 44);
    await page.mouse.click(cx, box!.y + box!.height / 2 + cardH / 2 - 42);
    await page.waitForTimeout(200);

    const state = await getDebug(page);
    expect(state?.state).toBe('MENU');
  });
});
