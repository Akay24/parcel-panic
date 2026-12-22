import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'publishing', 'poki');
const stageDir = path.join(outDir, '.stage');
const zipPath = path.join(outDir, 'parcelpanic-poki.zip');

fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(stageDir, { recursive: true, force: true });
fs.cpSync(distDir, stageDir, { recursive: true });

const indexPath = path.join(stageDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Remove GamePix script block and insert official Poki SDK v2 in <head>
html = html.replace(
  /<script>\s*window\.GamePixConfig[\s\S]*?gamepix\.sdk\.js[^>]*><\/script>\s*/,
  ''
);

const pokiSnippet = `    <script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>\n`;
html = html.replace('</head>', `${pokiSnippet}  </head>`);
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

console.log(`Built Poki SDK v2 ZIP: ${zipPath}`);
