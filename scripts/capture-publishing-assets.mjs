import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const pubDir = path.join(rootDir, 'publishing', 'shared');
const shotsDir = path.join(pubDir, 'screenshots');
const tmpVideoDir = path.join(pubDir, '.tmp-video');

fs.mkdirSync(shotsDir, { recursive: true });
fs.mkdirSync(tmpVideoDir, { recursive: true });

const iconHtml = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>
  html,body{margin:0;width:512px;height:512px;overflow:hidden;background:#0b1020;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
  .bg{position:relative;width:512px;height:512px;background:radial-gradient(circle at 50% 28%,#1c2947 0%,#0b1020 70%,#060914 100%);display:flex;align-items:center;justify-content:center;}
  .grid{position:absolute;inset:0;background-image:linear-gradient(to right,rgba(148,163,184,0.08) 1px,transparent 1px),linear-gradient(to bottom,rgba(148,163,184,0.08) 1px,transparent 1px);background-size:48px 48px;}
  .spot{position:absolute;top:-40px;left:50%;transform:translateX(-50%);width:420px;height:420px;background:radial-gradient(ellipse at top,rgba(245,158,11,0.28),transparent 70%);}
  .belt{position:absolute;left:0;right:0;top:290px;height:96px;background:#1b2232;border-top:10px solid #475c82;border-bottom:10px solid #3a4a6b;box-shadow:0 16px 32px rgba(0,0,0,0.5);}
  .parcel{position:relative;width:196px;height:196px;border-radius:26px;background:#991b1b;box-shadow:0 24px 48px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;margin-top:26px;border:5px solid #fef3c7;}
  .parcel-top{position:absolute;inset:10px 10px 16px 10px;border-radius:18px;background:linear-gradient(180deg,#f87171 0%,#ef4444 45%,#dc2626 100%);}
  .tape{position:absolute;left:10px;right:10px;top:50%;height:20px;transform:translateY(-50%);background:rgba(255,255,255,0.22);}
  .badge{position:relative;width:96px;height:96px;border-radius:50%;background:rgba(15,23,42,0.82);display:flex;align-items:center;justify-content:center;z-index:2;}
  .sym{width:54px;height:54px;border-radius:50%;background:#fca5a5;border:6px solid #fff;box-sizing:border-box;}
  .mini-blue{position:absolute;width:92px;height:92px;border-radius:14px;background:#2563eb;border:4px solid #bfdbfe;top:200px;left:42px;transform:rotate(-10deg);box-shadow:0 12px 24px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;}
  .mini-blue div{width:34px;height:34px;background:#93c5fd;border:3px solid #fff;transform:rotate(45deg);}
  .mini-yellow{position:absolute;width:92px;height:92px;border-radius:14px;background:#ca8a04;border:4px solid #fef08a;top:198px;right:42px;transform:rotate(10deg);box-shadow:0 12px 24px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;}
  .mini-yellow div{width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-bottom:34px solid #fef08a;}
  .title{position:absolute;top:36px;left:0;right:0;text-align:center;color:#f8fafc;font-weight:900;font-size:44px;letter-spacing:3px;text-shadow:0 6px 16px rgba(0,0,0,0.8);}
  .sub{position:absolute;top:88px;left:0;right:0;text-align:center;color:#f59e0b;font-weight:800;font-size:20px;letter-spacing:7px;text-shadow:0 3px 10px rgba(0,0,0,0.8);}
</style></head>
<body>
  <div class="bg">
    <div class="grid"></div>
    <div class="spot"></div>
    <div class="title">PARCEL PANIC</div>
    <div class="sub">NIGHT SHIFT</div>
    <div class="belt"></div>
    <div class="mini-blue"><div></div></div>
    <div class="mini-yellow"><div></div></div>
    <div class="parcel"><div class="parcel-top"></div><div class="tape"></div><div class="badge"><div class="sym"></div></div></div>
  </div>
</body></html>`;

const coverHtml = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>
  html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#0b1020;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
  .bg{position:relative;width:1280px;height:720px;background:radial-gradient(circle at 50% 25%,#1e2d4f 0%,#0b1020 68%,#060914 100%);overflow:hidden;}
  .grid{position:absolute;inset:0;background-image:linear-gradient(to right,rgba(148,163,184,0.07) 1px,transparent 1px),linear-gradient(to bottom,rgba(148,163,184,0.07) 1px,transparent 1px);background-size:64px 64px;}
  .beam{position:absolute;top:-20px;width:360px;height:680px;background:linear-gradient(180deg,rgba(245,158,11,0.16),rgba(245,158,11,0.0));clip-path:polygon(40% 0%,60% 0%,100% 100%,0% 100%);}
  .b1{left:80px;}.b2{left:460px;}.b3{left:840px;}
  .belt{position:absolute;left:-20px;right:-20px;top:450px;height:142px;background:#1b2232;border-top:14px solid #475c82;border-bottom:14px solid #3a4a6b;box-shadow:0 24px 48px rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:space-evenly;}
  .zone{position:absolute;left:510px;right:120px;top:0;bottom:0;background:rgba(245,158,11,0.11);border:3px solid rgba(245,158,11,0.6);}
  .box{position:relative;width:116px;height:116px;border-radius:18px;display:flex;align-items:center;justify-content:center;box-shadow:0 16px 32px rgba(0,0,0,0.55);z-index:2;}
  .red{background:#ef4444;border:5px solid #991b1b;}
  .blue{background:#3b82f6;border:5px solid #1e40af;}
  .yellow{background:#eab308;border:5px solid #a16207;}
  .green{background:#10b981;border:5px solid #065f46;}
  .red-hi{box-shadow:0 0 0 6px #fff, 0 0 28px rgba(252,165,165,0.85), 0 18px 36px rgba(0,0,0,0.6);}
  .circle{width:46px;height:46px;border-radius:50%;background:#fca5a5;border:5px solid #fff;}
  .diamond{width:38px;height:38px;background:#93c5fd;border:5px solid #fff;transform:rotate(45deg);}
  .tri{width:0;height:0;border-left:28px solid transparent;border-right:28px solid transparent;border-bottom:46px solid #fef08a;}
  .sq{width:42px;height:42px;border-radius:8px;background:#6ee7b7;border:5px solid #fff;}
  .badge{position:absolute;top:-22px;background:#b45309;color:#fef3c7;font-size:13px;font-weight:900;padding:4px 10px;border-radius:6px;letter-spacing:1px;}
  .title{position:absolute;top:128px;left:0;right:0;text-align:center;color:#f8fafc;font-weight:900;font-size:96px;letter-spacing:8px;text-shadow:0 10px 28px rgba(0,0,0,0.8);}
  .sub{position:absolute;top:248px;left:0;right:0;text-align:center;color:#f59e0b;font-weight:900;font-size:32px;letter-spacing:14px;text-shadow:0 4px 14px rgba(0,0,0,0.8);}
  .tag{position:absolute;top:314px;left:0;right:0;text-align:center;color:#cbd5e1;font-weight:600;font-size:24px;letter-spacing:1px;}
  .cta{position:absolute;bottom:34px;left:50%;transform:translateX(-50%);background:#f59e0b;color:#0b1020;font-weight:900;font-size:22px;padding:12px 34px;border-radius:14px;letter-spacing:2px;box-shadow:0 8px 24px rgba(0,0,0,0.5);}
</style></head>
<body>
  <div class="bg">
    <div class="grid"></div>
    <div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div>
    <div class="title">PARCEL PANIC</div>
    <div class="sub">NIGHT SHIFT</div>
    <div class="tag">Sort Fast · Build Combos · Survive the Shift</div>
    <div class="belt">
      <div class="zone"></div>
      <div class="box red"><div class="circle"></div></div>
      <div class="box blue"><div class="diamond"></div></div>
      <div class="box yellow red-hi"><div class="badge">PRIORITY</div><div class="tri"></div></div>
      <div class="box green"><div class="sq"></div></div>
    </div>
    <div class="cta">HTML5 ARCADE · DESKTOP & MOBILE</div>
  </div>
</body></html>`;

async function run() {
  const browser = await chromium.launch();

  // 1. Render Icon (512x512)
  const iconCtx = await browser.newContext({ viewport: { width: 512, height: 512 } });
  const iconPage = await iconCtx.newPage();
  await iconPage.setContent(iconHtml);
  await iconPage.waitForTimeout(150);
  await iconPage.screenshot({ path: path.join(pubDir, 'icon-512x512.png') });
  await iconCtx.close();

  // 2. Render Landscape Cover (1280x720)
  const coverCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const coverPage = await coverCtx.newPage();
  await coverPage.setContent(coverHtml);
  await coverPage.waitForTimeout(150);
  await coverPage.screenshot({ path: path.join(pubDir, 'cover-1280x720.png') });
  await coverCtx.close();

  // 3. Record actual gameplay trailer + 3 real screenshots against local dev server
  const playCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: tmpVideoDir, size: { width: 1280, height: 720 } },
  });
  const page = await playCtx.newPage();
  const baseUrl = process.env.BASE_URL || 'http://localhost:5173';

  await page.goto(baseUrl);
  await page.waitForFunction(() => window.__PARCEL_PANIC__?.state === 'MENU', { timeout: 15_000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(shotsDir, 'screenshot-1-menu.png') });

  // Click PLAY SHIFT
  const box = await page.locator('canvas').boundingBox();
  const titleY = Math.max(108, box.height * 0.22);
  const btnStartY = Math.max(titleY + 138, box.height * 0.44);
  await page.mouse.click(box.x + box.width / 2, box.y + btnStartY);

  await page.waitForFunction(() => window.__PARCEL_PANIC__?.state === 'PLAYING', { timeout: 10_000 });

  // Play real sorting for ~8 seconds to build combo and capture active screenshot
  const deadline = Date.now() + 9_000;
  let capturedGameplay = false;
  while (Date.now() < deadline) {
    const st = await page.evaluate(() => window.__PARCEL_PANIC__);
    if (st?.targetColor && st?.binKeyMap?.[st.targetColor]) {
      if (!capturedGameplay && st.sortedCount >= 2) {
        capturedGameplay = true;
        await page.waitForTimeout(120);
        await page.screenshot({ path: path.join(shotsDir, 'screenshot-2-gameplay.png') });
      }
      await page.keyboard.press(`Digit${st.binKeyMap[st.targetColor]}`);
      await page.waitForTimeout(260);
    } else {
      await page.waitForTimeout(160);
    }
  }

  // Trigger Rule Shift (if dev server hook present) for 3rd dramatic screenshot
  const hasShiftHook = await page.evaluate(() => Boolean(window.__PARCEL_PANIC_TEST__?.triggerRuleShift));
  if (hasShiftHook) {
    await page.evaluate(() => window.__PARCEL_PANIC_TEST__.triggerRuleShift());
    await page.waitForTimeout(550);
  }
  await page.screenshot({ path: path.join(shotsDir, 'screenshot-3-ruleshift.png') });
  await page.waitForTimeout(700);

  const videoPath = await page.video()?.path();
  await playCtx.close();

  if (videoPath && fs.existsSync(videoPath)) {
    const dest = path.join(pubDir, 'gameplay-trailer.webm');
    fs.copyFileSync(videoPath, dest);
  }

  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
  await browser.close();
  console.log('Publishing assets captured successfully.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
