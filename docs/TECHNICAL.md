# Parcel Panic: Night Shift — Technical Documentation

## 1. Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Language | TypeScript (strict mode) | `^5.7.2` |
| Game Engine | Phaser 3 | `^3.88.2` |
| Bundler | Vite | `^6.0.0` |
| Rendering | HTML5 Canvas / WebGL (Phaser AUTO) | — |
| Audio | Web Audio API (procedural synthesis) | — |
| Persistence | `localStorage` with safe fallback | — |
| E2E Testing | Playwright | `^1.49.0` |

## 2. Architecture

```text
parcel-panic/
├── public/favicon/favicon.svg
├── src/
│   ├── main.ts                 # Boot entry & scroll prevention
│   ├── game.ts                 # Phaser.Game factory
│   ├── config/
│   │   ├── constants.ts        # Palette, categories, phase tables, state graph
│   │   └── gameConfig.ts       # Responsive layout calculator & Phaser config
│   ├── scenes/
│   │   ├── BootScene.ts
│   │   ├── PreloadScene.ts
│   │   ├── MenuScene.ts        # Title, How-to-Play modal, animated backdrop
│   │   ├── GameScene.ts        # Core gameplay loop & orchestration
│   │   ├── PauseScene.ts       # Modal pause overlay
│   │   └── GameOverScene.ts    # Stats card & restart flow
│   ├── entities/
│   │   ├── Package.ts          # Procedural vector parcels + special badges
│   │   ├── Conveyor.ts         # Animated belt ribs, rails, sort-zone scanner
│   │   └── SortingBin.ts       # Interactive bins with hover/press/flash states
│   ├── systems/                # Pure rendering-independent game logic
│   │   ├── ComboSystem.ts
│   │   ├── DifficultySystem.ts
│   │   ├── PackageSpawner.ts
│   │   ├── ProgressionSystem.ts
│   │   ├── ScoringSystem.ts
│   │   └── SortingSystem.ts
│   ├── input/InputManager.ts   # Keyboard binding & clean teardown
│   ├── audio/AudioManager.ts   # Web Audio synthesizer & music loop
│   ├── storage/SaveManager.ts  # Resilient LocalStorage persistence
│   ├── ui/
│   │   ├── HUD.ts
│   │   ├── MainMenu.ts
│   │   └── GameOverUI.ts
│   └── utils/helpers.ts
├── tests/
│   ├── ui.spec.ts
│   ├── gameplay.spec.ts
│   └── mobile.spec.ts
└── docs/
    ├── GAME_DESIGN.md
    ├── TECHNICAL.md
    ├── PUBLISHING.md
    └── ASSET_LICENSES.md
```

## 3. Key Engineering Decisions

1. **Dynamic Responsive Layout (`Phaser.Scale.RESIZE`)** — Rather than letterboxing a fixed 1280×720 box onto portrait phones (which makes buttons tiny), `computeLayout(width, height)` switches smoothly between a 4-across horizontal bin row on landscape/desktop and a generous **2×2 thumb grid** on portrait mobile.
2. **Decoupled Gameplay Systems** — Scoring, combos, spawning, difficulty curves, progression, and sort evaluation live in `src/systems/` with zero Phaser dependencies.
3. **Procedural Vector Graphics & Synthesized Audio** — Eliminates external asset download latency, guarantees zero licensing issues, and produces a tiny **~17 kB gzipped** application bundle (plus the cached Phaser vendor chunk).
4. **Strict Lifecycle & Listener Cleanup** — Every scene unregisters `scale.on('resize')`, keyboard handlers, and timers inside `events.once('shutdown')` to prevent memory leaks or duplicated inputs across repeated restarts.
5. **State Machine Guards** — `canTransitionState(from, to)` prevents invalid transitions across `MENU`, `PLAYING`, `PAUSED`, and `GAME_OVER`.
6. **Zero-Error Storage Fallback** — `SaveManager` probes `localStorage`, validates every parsed field with type guards, and degrades gracefully if storage is blocked or corrupted.

## 4. Future Portal SDK Integration Point

Platform-specific hooks (pause/resume on ad break, commercial/rewarded ad breaks, gameplay start/stop events) should live in a dedicated adapter module (e.g., `src/platform/PortalAdapter.ts`) that wraps `GameScene` lifecycle callbacks without coupling core gameplay systems to any portal SDK.
