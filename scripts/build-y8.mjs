import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const APP_ID = process.env.Y8_APP_ID || '6b2a659bbfd429d813b93473';
const GAME_ID = process.env.Y8_GAME_ID || '306533';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'publishing', 'y8');
const stageDir = path.join(outDir, '.stage');
const zipPath = path.join(outDir, 'parcelpanic-y8.zip');

fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(stageDir, { recursive: true, force: true });
fs.cpSync(distDir, stageDir, { recursive: true });

const indexPath = path.join(stageDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Remove GamePix script block and insert official Y8 Minimal SDK v2 in <head>
html = html.replace(
  /<script>\s*window\.GamePixConfig[\s\S]*?gamepix\.sdk\.js[^>]*><\/script>\s*/,
  ''
);

const y8Snippet = `    <script>
      window.__Y8_CONFIG__ = { appId: "${APP_ID}", gameId: "${GAME_ID}" };
    </script>
    <script src="https://cdn.y8.com/minimal-sdk/2-0/y8.min.js" async></script>\n`;

html = html.replace('</head>', `${y8Snippet}  </head>`);
fs.writeFileSync(indexPath, html, 'utf8');

// Remove empty placeholder dirs
for (const dir of ['images', 'audio', 'fonts']) {
  const full = path.join(stageDir, 'assets', dir);
  if (fs.existsSync(full) && fs.readdirSync(full).length === 0) {
    fs.rmdirSync(full);
  }
}

fs.rmSync(zipPath, { force: true });
execSync(`cd "${stageDir}" && zip -r "${zipPath}" . -x "*.DS_Store"`, { stdio: 'inherit' });
fs.rmSync(stageDir, { recursive: true, force: true });

console.log(`Built Y8 ZIP (appId=${APP_ID}, gameId=${GAME_ID}): ${zipPath}`);
