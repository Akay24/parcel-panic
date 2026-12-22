# Parcel Panic: Night Shift

A fast-paced, colorblind-accessible HTML5 arcade parcel-sorting game built with **Phaser 3**, **TypeScript**, and **Vite**.

## Play Live

- **Playgama:** https://playgama.ai/play/6gw234mv2rn3qz
- **itch.io:** https://akayroot.itch.io/parcel-panic-night-shift

## Features

- **4 distinct parcel categories** with color + geometric symbol + key binding (`1` Red Circle, `2` Blue Diamond, `3` Yellow Triangle, `4` Green Square).
- **Smooth conveyor & responsive layout** supporting desktop landscape (4-across bins) and mobile portrait (2×2 thumb grid) with zero scrolling.
- **4 progressive difficulty phases:** Training → Normal Ops → High Pressure → Night Shift Chaos.
- **Special packages:** Priority (fast bonus), Fragile (tap ×2), Bonus (+points & streak heal), and Mystery (`SHIFT ?` temporary bin swap with live `1–4` keys).
- **Synthesized Web Audio SFX & background loop** with mute toggle and autoplay compliance.
- **Persistent best score & settings** via `localStorage` with safe fallback.
- **Full game flow:** Main Menu, How to Play modal, Gameplay HUD, Pause overlay, and Game Over stats card.
- **Isolated multi-portal SDK adapters** (`src/platform/`) supporting GamePix, GameMonetize, Playgama, CrazyGames, itch.io, Y8, and Poki.

## Commands

```bash
npm install               # Install dependencies
npm run dev               # Start dev server (http://localhost:5173)
npm run typecheck         # Strict TypeScript check
npm test                  # Run Playwright E2E suite (desktop + mobile)
npm run build             # Build core production bundle (dist/)
npm run preview           # Preview production build (http://localhost:4173)

# Portal-specific distribution builds
npm run build:gamemonetize
npm run build:playgama
npm run build:crazygames
npm run build:y8
npm run build:poki
```

## Project Structure

```text
parcel-panic/
├── src/                  # Game source (config, systems, entities, scenes, platform adapters, ui, audio, input, storage)
├── tests/                # Playwright E2E tests (ui, gameplay, mobile)
├── scripts/              # Per-portal packagers & publishing asset capture script
├── docs/                 # GDD, technical architecture, asset licenses, QA screenshots
└── publishing/
    ├── shared/           # Master icon (512x512), cover (1280x720), trailer, gameplay screenshots
    ├── gamepix/          # GamePix SDK v3 ZIP + 256x256 icon + 1360x850 cover
    ├── gamemonetize/     # GameMonetize ZIP + 512x512 / 512x384 / 512x340 JPGs
    ├── playgama/         # Playgama Bridge v2 ZIP + 800x800 / 1080x1920 / 1920x1080 covers
    ├── crazygames/       # Standalone Basic Launch ZIP, unzipped upload/, 3 covers, preview video
    ├── itch/             # Standalone itch.io ZIP + 630x500 cover
    ├── y8/               # Y8 SDK v2 ZIP + full media pack + 1280x720 MP4 gameplay video
    └── poki/             # Poki SDK v2 ZIP
```

## Documentation

- [Game Design Document](docs/GAME_DESIGN.md)
- [Technical Architecture](docs/TECHNICAL.md)
- [Publishing Metadata](publishing/METADATA.md)
- [Platform Comparison](publishing/PLATFORM_COMPARISON.md)
- [Submission Checklists](publishing/SUBMISSION_CHECKLIST.md)
- [Asset Licenses](docs/ASSET_LICENSES.md)

## License

Released under the [MIT License](LICENSE).
