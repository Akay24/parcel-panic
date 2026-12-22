import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'publishing', 'playgama');
const stageDir = path.join(outDir, 'dist');
const zipPath = path.join(outDir, 'parcelpanic-playgama-1.0.1.zip');

fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(stageDir, { recursive: true, force: true });
fs.cpSync(distDir, stageDir, { recursive: true });

// Remove GamePix script block from dist copy and add Playgama Bridge v2 FIRST in <head>
const indexPath = path.join(stageDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(
  /<script>\s*window\.GamePixConfig[\s\S]*?gamepix\.sdk\.js[^>]*><\/script>\s*/,
  ''
);

const bridgeScript = `    <script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>\n`;
html = html.replace('<head>', `<head>\n${bridgeScript}`);

// Initialize bridge before game bundle runs
const initSnippet = `    <script>
      if (window.bridge && typeof window.bridge.initialize === 'function') {
        window.bridge.initialize().then(function () {
          window.__PLAYGAMA_READY__ = true;
        }).catch(function () {});
      }
    </script>\n`;
html = html.replace('</head>', `${initSnippet}  </head>`);

fs.writeFileSync(indexPath, html, 'utf8');

// Write official playgama-bridge-config.json beside index.html
const bridgeConfig = {
  platforms: {
    game_distribution: { gameId: '' },
    vk: { gameId: '' },
    y8: { gameId: '' },
    crazy_games: { gameId: '' },
    poki: { gameId: '' },
    playgama: { gameId: '' },
  },
};
fs.writeFileSync(
  path.join(stageDir, 'playgama-bridge-config.json'),
  JSON.stringify(bridgeConfig, null, 2),
  'utf8'
);

// Remove empty placeholder dirs
for (const dir of ['images', 'audio', 'fonts']) {
  const full = path.join(stageDir, 'assets', dir);
  if (fs.existsSync(full) && fs.readdirSync(full).length === 0) {
    fs.rmdirSync(full);
  }
}

fs.rmSync(zipPath, { force: true });
execSync(`cd "${stageDir}" && zip -r "${zipPath}" . -x "*.DS_Store"`, { stdio: 'inherit' });
console.log(`Built Playgama ZIP: ${zipPath}`);
