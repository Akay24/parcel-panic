# Parcel Panic: Night Shift — Game Design Document

**Game ID:** GAME-001  
**Genre:** Arcade / Reflex / Casual  
**Target Platforms:** Desktop browsers, mobile browsers, HTML5 game distribution portals  

## 1. Story & Setting

You operate the automated parcel-sorting junction inside a bustling logistics warehouse during the night shift. Packages roll down the conveyor toward the drop chute. Your job is to route every parcel into its matching destination bin before it falls off the line.

## 2. Core Gameplay Loop

1. A parcel spawns on the left end of the conveyor belt.
2. The parcel moves steadily toward the sorting zone on the right.
3. The front-most active parcel is highlighted with a pulsing white target frame.
4. The player presses the matching key (`1`–`4`) or clicks/taps the matching sorting bin.
5. Correct deliveries animate smoothly into the bin, trigger particle bursts, add points, and build the combo streak.
6. Incorrect or missed deliveries break the combo and record a mistake.
7. Exceeding the allowed mistake limit (`5`) ends the shift.
8. Players can immediately restart and beat their persistent best score.

## 3. Colorblind-Accessible Parcel Categories

Each destination pairs a distinct hue with a unique geometric shape, destination label, and key binding:

| Category | Color | Symbol | Key | Label |
|---|---|---|---|---|
| Red | `#ef4444` | Circle | `1` | `EXPRESS` |
| Blue | `#3b82f6` | Diamond | `2` | `AIR FREIGHT` |
| Yellow | `#eab308` | Triangle | `3` | `STANDARD` |
| Green | `#10b981` | Square | `4` | `ECO POST` |

## 4. Difficulty Progression

| Phase | Name | Parcels Sorted | Active Colors | Belt Speed | Spawn Interval | Special Chance |
|---|---|---|---|---|---|---|
| 1 | TRAINING | 0–7 | Red, Blue | `0.145` → ramped | `2200 ms` | `0%` |
| 2 | NORMAL OPS | 8–21 | All 4 | `0.195` → ramped | `1650 ms` | `8%` |
| 3 | HIGH PRESSURE | 22–41 | All 4 | `0.250` → ramped | `1220 ms` | `22%` |
| 4 | NIGHT SHIFT CHAOS | 42+ | All 4 | `0.315+` | `920 → 580 ms` | `32%` |

## 5. Special Packages

- **PRIORITY** — Gold badge & amber pulse. Sorting while progress on the belt is `<= 0.55` awards a **2× base point fast bonus**.
- **FRAGILE** — Corner brackets & `FRAGILE ×2` badge. Requires **two taps/presses** on the matching bin to cushion-route safely (`+50` base bonus).
- **MYSTERY (`SHIFT ?`)** — Purple shimmer. Sorting correctly awards `+75` base bonus and triggers a **6.5-second Rule Shift**, visibly swapping bin positions with a countdown banner before restoring them.
- **BONUS (`BONUS +`)** — Cyan ribbon. Awards `+150` base points and restores **1 mistake** if the player has an active streak of `>= 3`.

## 6. Scoring & Failure Rules

- Base points per correct parcel: `100`.
- Combo multiplier: `×1` to `×5` (steps up every `3` consecutive correct deliveries).
- Mistake limit: `5`.
- Mistake causes: `WRONG_BIN`, `MISSED`, `FRAGILE_DROPPED`.
- High score, highest combo, total sorted, games played, and audio settings persist via `localStorage`.

## 7. Controls

- **Desktop:** Keys `1`, `2`, `3`, `4` (or Numpad `1`–`4`), mouse click on sorting bins, `Esc` / `P` to pause, `M` to mute.
- **Mobile:** Large touch-friendly sorting bins arranged in a 2×2 thumb grid on portrait viewports, with scrolling disabled (`touch-action: none`).
