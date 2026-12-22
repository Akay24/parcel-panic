# Parcel Panic: Night Shift

A fast-paced, colorblind-accessible HTML5 arcade parcel-sorting game built with **Phaser 3**, **TypeScript**, and **Vite**.

## Features

- **4 distinct parcel categories** with color + geometric symbol + key binding (`1` Red Circle, `2` Blue Diamond, `3` Yellow Triangle, `4` Green Square).
- **Smooth conveyor & responsive layout** supporting desktop landscape (4-across bins) and mobile portrait (2×2 thumb grid) with zero scrolling.
- **4 progressive difficulty phases:** Training → Normal Ops → High Pressure → Night Shift Chaos.
- **Special packages:** Priority (fast bonus), Fragile (tap ×2), Bonus (+points & streak heal), and Mystery (`SHIFT ?` temporary bin swap).
- **Synthesized Web Audio SFX & background loop** with mute toggle and autoplay compliance.
- **Persistent best score & settings** via `localStorage` with safe fallback.
- **Full game flow:** Main Menu, How to Play modal, Gameplay HUD, Pause overlay, and Game Over stats card.

## Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Typecheck
npm run typecheck

# Build production bundle (outputs to dist/)
npm run build

# Preview production bundle locally
npm run preview

# Run Playwright browser tests
npm test
```

## Documentation

- [Game Design Document](docs/GAME_DESIGN.md)
- [Technical Architecture](docs/TECHNICAL.md)
- [HTML5 Publishing Package](docs/PUBLISHING.md)
- [Asset Licenses](docs/ASSET_LICENSES.md)

## License

Released under the [MIT License](LICENSE).
