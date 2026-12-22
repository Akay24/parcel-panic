# Parcel Panic: Night Shift — Asset & License Documentation

## Summary

**Zero third-party art, audio, or font assets are bundled in this release.**

All visuals, animations, icons, sound effects, and background music are generated procedurally at runtime using Phaser 3 Graphics/Canvas primitives and the Web Audio API.

## Asset Inventory

| Asset | Origin | License | Notes |
|---|---|---|---|
| Conveyor, parcels, bins, HUD, backgrounds | Original procedural code (`src/entities/`, `src/ui/`, `src/scenes/`) | Original work — owned by project | Drawn via Phaser 3 Graphics |
| Favicon (`public/favicon/favicon.svg`) | Original SVG authored for this project | Original work — owned by project | No external references |
| Particle sprite (`spark`) | Procedurally generated in `PreloadScene.ts` | Original work — owned by project | 12×12 circle texture |
| Sound effects & music loop | Procedurally synthesized via Web Audio API (`src/audio/AudioManager.ts`) | Original work — owned by project | Autoplay-safe oscillators |
| Typography | System font stack (`-apple-system`, `Segoe UI`, `Roboto`, monospace) | Operating system defaults | Zero external font downloads |

## Runtime Software Dependencies

| Package | Version | License |
|---|---|---|
| `phaser` | `^3.88.2` | MIT License |

No watermarked, copyrighted, or unlicensed assets are used anywhere in the repository.
