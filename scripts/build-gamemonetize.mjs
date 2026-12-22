import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const GAME_ID = process.env.GM_GAME_ID || 'bl36txbgd0s505ro2p4f0nvjlv7agnur';
const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'publishing', 'gamemonetize');
const stageDir = path.join(outDir, '.stage');
const zipPath = path.join(outDir, 'parcelpanic.zip');

fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(stageDir, { recursive: true, force: true });
fs.cpSync(distDir, stageDir, { recursive: true });

const indexPath = path.join(stageDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

const gmSnippet = `<script type="text/javascript">
      window.__GM_EVENT_QUEUE__ = [];
      window.SDK_OPTIONS = {
        gameId: "${GAME_ID}",
        onEvent: function (a) {
          if (typeof window.__GM_EVENT_BRIDGE__ === "function") {
            window.__GM_EVENT_BRIDGE__(a);
          } else if (Array.isArray(window.__GM_EVENT_QUEUE__)) {
            window.__GM_EVENT_QUEUE__.push(a);
          }
        }
      };
      (function (a, b, c) {
        var d = a.getElementsByTagName(b)[0];
        if (!a.getElementById(c)) {
          var s = a.createElement(b);
          s.id = c;
          s.src = "https://api.gamemonetize.com/sdk.js";
          s.onerror = function () { window.__GM_LOAD_ERROR__ = true; };
          d.parentNode.insertBefore(s, d);
        }
      })(document, "script", "gamemonetize-sdk");
    </script>`;

// Remove GamePix script block and place official GameMonetize SDK snippet in <head>
const stripped = html.replace(
  /<script>\s*window\.GamePixConfig[\s\S]*?gamepix\.sdk\.js[^>]*><\/script>\s*/,
  ''
);

if (stripped === html) {
  throw new Error('Could not locate GamePix script block in dist/index.html');
}

const replaced = stripped.replace('</head>', `${gmSnippet}\n  </head>`);
if (replaced === stripped) {
  throw new Error('Could not locate </head> in dist/index.html');
}

fs.writeFileSync(indexPath, replaced, 'utf8');

// Remove empty placeholder dirs from staging
for (const dir of ['images', 'audio', 'fonts']) {
  const full = path.join(stageDir, 'assets', dir);
  if (fs.existsSync(full) && fs.readdirSync(full).length === 0) {
    fs.rmdirSync(full);
  }
}

fs.rmSync(zipPath, { force: true });
execSync(`cd "${stageDir}" && zip -r "${zipPath}" . -x "*.DS_Store"`, { stdio: 'inherit' });
fs.rmSync(stageDir, { recursive: true, force: true });

console.log(`Built GameMonetize ZIP with Game ID ${GAME_ID}: ${zipPath}`);
