# Parcel Panic: Night Shift — HTML5 Publishing Package

## 1. Portal Metadata

- **Title:** Parcel Panic: Night Shift
- **Game ID:** GAME-001
- **Genre:** Arcade / Reflex / Casual
- **Short Description (≤ 120 chars):**  
  Sort fast-moving parcels on the night-shift conveyor! Build combos, handle special packages, and beat your high score.
- **Full Description:**  
  Step into the automated warehouse during the chaotic night shift. Packages roll down the conveyor belt and must be routed to their matching destination bins—Red Express, Blue Air Freight, Yellow Standard, and Green Eco Post—using distinct colors and geometric symbols for effortless readability. Start slow during Training, then survive accelerating speeds, double-tap Fragile parcels, Priority speed bonuses, streak-healing Bonus crates, and Mystery packages that temporarily swap the sorting bins!
- **Gameplay Instructions:**  
  Match the highlighted front-most parcel to its bin before it reaches the end of the belt. Desktop: press keys `1`–`4` or click the sorting bins. Mobile: tap the large sorting bins. Press `P` or `Esc` to pause. Five mistakes end the shift.
- **Tags:** `arcade`, `reflex`, `casual`, `sorting`, `conveyor`, `high-score`, `mobile-friendly`, `colorblind-friendly`, `warehouse`, `fast-paced`
- **Recommended Age Rating:** Everyone / PEGI 3 (no violence, no chat, no external links, no microtransactions)

## 2. Visual Assets Plan

### Thumbnail Concept
- Dark navy warehouse background with diagonal amber spotlight beams.
- Glowing conveyor belt carrying vibrant Red, Blue, Yellow, and Green parcels with crisp geometric icons.
- Large centered title badge: **PARCEL PANIC** in bold white with **NIGHT SHIFT** in industrial amber.
- High-contrast silhouette readable at small portal tile sizes (`256×256` and `512×384`).

### Screenshot Set
Generated automatically by Playwright into `docs/screenshots/`:
- `menu-desktop.png` (1280×720) — Main menu with animated conveyor backdrop.
- `howto-desktop.png` (1280×720) — How to Play visual rules modal.
- `gameplay-desktop.png` (1280×720) — Active sorting gameplay with HUD and bins.
- `pause-desktop.png` (1280×720) — Pause overlay.
- `gameover-desktop.png` (1280×720) — Shift Over summary & best score card.
- `menu-mobile.png` (412×915) — Mobile portrait menu.
- `gameplay-mobile.png` (412×915) — Mobile portrait 2×2 touch bin layout.

## 3. Technical Specifications

- **Build Tool:** Vite (`base: './'` for relative portal subpath hosting)
- **Output Directory:** `dist/`
- **Entry Point:** `dist/index.html`
- **Backend Required:** None (100% client-side, self-contained)
- **Bundle Footprint:** `index.html` 3.0 kB · game code 55.1 kB (17.4 kB gzip) · Phaser 3 vendor 1.48 MB (339.8 kB gzip)
- **Offline/Storage:** Works with or without `localStorage`

## 4. Portal Readiness & Monetization Note

This initial release contains **zero fake ads, zero simulated revenue, zero unverified SDKs, and zero external analytics**. Before submitting to any distribution portal, consult that portal's latest official documentation and review commercial/exclusivity terms:

- **Poki:** Integrate official Poki SDK (`gameplayStart`, `gameplayStop`, `commercialBreak`, `rewardedBreak`), verify strict asset size budget, and remove any external links.
- **CrazyGames:** Integrate official CrazyGames SDK v3, support mute-on-ad, ensure responsive aspect ratios, and provide required cover images (`1920×1080`, `800×1200`, `800×800`).
- **GamePix / GameMonetize / Playgama:** Wrap platform pause/mute hooks inside a dedicated `PortalAdapter`, verify relative path loading inside sandboxed `<iframe>`, and upload portal-specific thumbnails.

## 5. Pre-Submission Checklist

- [x] Relative asset paths (`base: './'`) configured in Vite.
- [x] Zero runtime dev dependencies required.
- [x] Zero copyrighted or unlicensed external assets.
- [x] Works on desktop mouse/keyboard and mobile touch portrait viewports.
- [x] Audio starts only after user interaction and supports mute.
- [ ] Generate final raster PNG cover art/thumbnails in portal-required dimensions.
- [ ] Integrate chosen portal's official SDK (if monetizing through a portal).
- [ ] Review portal exclusivity and revenue-share terms before submission.
