import { test, expect, Page } from '@playwright/test';

interface DebugState {
  state: 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
  score: number;
  bestScore: number;
  comboMultiplier: number;
  streak: number;
  sortedCount: number;
  mistakes: number;
  maxMistakes: number;
  phase: number;
  activePackages: number;
  targetColor: 'red' | 'blue' | 'yellow' | 'green' | null;
  targetSpecial: string | null;
  targetTapsRemaining: number;
  muted: boolean;
  ruleShiftActive: boolean;
}

const COLOR_TO_KEY: Record<'red' | 'blue' | 'yellow' | 'green', string> = {
  red: 'Digit1',
  blue: 'Digit2',
  yellow: 'Digit3',
  green: 'Digit4',
};

async function getDebug(page: Page): Promise<DebugState> {
  return page.evaluate(() => {
    const w = window as unknown as { __PARCEL_PANIC__: DebugState };
    return w.__PARCEL_PANIC__;
  });
}

async function startGameFromMenu(page: Page) {
  await page.waitForFunction(() => {
    const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
    return w.__PARCEL_PANIC__?.state === 'MENU';
  }, { timeout: 15_000 });

  const box = await page.locator('canvas').boundingBox();
  expect(box).not.toBeNull();
  const isNarrow = box!.width < 480;
  const titleY = Math.max(108, box!.height * 0.22);
  const btnStartY = Math.max(titleY + (isNarrow ? 118 : 138), box!.height * 0.44);

  await page.mouse.click(box!.x + box!.width / 2, box!.y + btnStartY);
  await page.waitForFunction(() => {
    const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
    return w.__PARCEL_PANIC__?.state === 'PLAYING';
  }, { timeout: 10_000 });
}

test.describe('Parcel Panic: Core Gameplay Loop', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 900, 'Desktop keyboard gameplay test');

  test('correct sorting increases score, streak, combo, and advances phase', async ({ page }) => {
    await page.goto('/');
    await startGameFromMenu(page);

    let sortedGoal = 9;
    let deadline = Date.now() + 24_000;
    let lastScreenshotTaken = false;

    while (Date.now() < deadline) {
      const st = await getDebug(page);
      if (st.sortedCount >= sortedGoal) break;

      if (st.targetColor) {
        const key = COLOR_TO_KEY[st.targetColor];
        await page.keyboard.press(key);
        if (st.sortedCount >= 3 && !lastScreenshotTaken) {
          lastScreenshotTaken = true;
          await page.waitForTimeout(120);
          await page.screenshot({ path: 'docs/screenshots/gameplay-desktop.png' });
        }
        await page.waitForTimeout(110);
      } else {
        await page.waitForTimeout(150);
      }
    }

    const finalSt = await getDebug(page);
    expect(finalSt.sortedCount).toBeGreaterThanOrEqual(8);
    expect(finalSt.score).toBeGreaterThan(0);
    expect(finalSt.phase).toBeGreaterThanOrEqual(2);
    expect(finalSt.comboMultiplier).toBeGreaterThanOrEqual(2);
  });

  test('pause and resume halt and restore gameplay cleanly', async ({ page }) => {
    await page.goto('/');
    await startGameFromMenu(page);

    await page.keyboard.press('Escape');
    await page.waitForFunction(() => {
      const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
      return w.__PARCEL_PANIC__?.state === 'PAUSED';
    }, { timeout: 5_000 });

    await page.waitForTimeout(200);
    await page.screenshot({ path: 'docs/screenshots/pause-desktop.png' });

    const before = await getDebug(page);
    await page.waitForTimeout(1500);
    const during = await getDebug(page);
    expect(during.mistakes).toBe(before.mistakes);
    expect(during.activePackages).toBe(before.activePackages);

    await page.keyboard.press('Escape');
    await page.waitForFunction(() => {
      const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
      return w.__PARCEL_PANIC__?.state === 'PLAYING';
    }, { timeout: 5_000 });
  });

  test('mistakes end shift, trigger Game Over, persist best score, and restart cleanly', async ({ page }) => {
    await page.goto('/');
    await startGameFromMenu(page);

    // First score 1 correct parcel so best score > 0
    await page.waitForFunction(() => {
      const w = window as unknown as { __PARCEL_PANIC__?: { targetColor: string | null } };
      return w.__PARCEL_PANIC__?.targetColor !== null;
    });
    const first = await getDebug(page);
    await page.keyboard.press(COLOR_TO_KEY[first.targetColor!]);
    await page.waitForTimeout(180);

    // Now deliberately press wrong keys until GAME_OVER
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      const st = await getDebug(page);
      if (st.state === 'GAME_OVER') break;
      if (st.targetColor) {
        const wrongColor = st.targetColor === 'red' ? 'blue' : 'red';
        await page.keyboard.press(COLOR_TO_KEY[wrongColor]);
      }
      await page.waitForTimeout(180);
    }

    const overSt = await getDebug(page);
    expect(overSt.state).toBe('GAME_OVER');
    expect(overSt.mistakes).toBe(overSt.maxMistakes);
    expect(overSt.bestScore).toBeGreaterThan(0);

    await page.waitForTimeout(450);
    await page.screenshot({ path: 'docs/screenshots/gameover-desktop.png' });

    // Verify localStorage persistence across reload
    await page.reload();
    await page.waitForFunction(() => {
      const w = window as unknown as { __PARCEL_PANIC__?: { state: string } };
      return w.__PARCEL_PANIC__?.state === 'MENU';
    });
    const menuAfterReload = await getDebug(page);
    expect(menuAfterReload.bestScore).toBeGreaterThan(0);
  });
});
