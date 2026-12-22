# Platform Submission Checklists

Legend:
- `[x]` **Completed automatically** in this workspace
- `[ ] (MANUAL)` **Requires your manual action**
- `[ ] (ACCOUNT)` **Requires developer account access / login**
- `[ ] (APPROVAL)` **Requires platform review / approval**

---

## 1. GamePix (Primary Target — SDK v3 Integrated)

- [x] Official GamePix SDK v3 script loaded in `index.html` with `window.GamePixConfig = { lifecycle: 'manual' }`
- [x] Platform adapter implemented (`src/platform/GamePixAdapter.ts`) using documented methods only:
  - `lifecycle.loading()`, `lifecycle.loaded()`, `lifecycle.gameStart()`
  - `events.on('pause')` / `events.on('resume')` (pauses loop + mutes audio without overwriting saved mute setting)
  - `updateScore(number)`, `updateLevel(number)`, `happyMoment(type)`
  - `ads.interstitial()` triggered **only** on Game Over → Play Again / Main Menu transition (never during active sorting)
- [x] Graceful fallback to `NoOpAdapter` when SDK is absent/offline (local dev unaffected)
- [x] Zero external links, "More Games" buttons, social widgets, or competing ads inside the game
- [x] Production ZIP built with `index.html` at exact root (`publishing/parcel-panic-gamepix-v1.0.0.zip`)
- [x] Relative asset paths (`base: './'`) verified
- [x] Icon (`512×512`), landscape cover (`1280×720`), 3 real screenshots, metadata, and gameplay trailer created
- [ ] (ACCOUNT) Sign in or create a developer account at `https://partners.gamepix.com`
- [ ] (MANUAL) Test `parcel-panic-gamepix-v1.0.0.zip` in the official GamePix SDK Testing Toolkit / dashboard preview
- [ ] (MANUAL) Create a new game draft, fill metadata from `publishing/METADATA.md`, upload `icon-512x512.png`, `cover-1280x720.png`, screenshots, and ZIP
- [ ] (MANUAL) Review GamePix commercial, revenue-share, and exclusivity terms before submitting
- [ ] (APPROVAL) Pass GamePix QA review and receive publication confirmation

---

## 2. GameMonetize

- [x] Core gameplay decoupled behind `PlatformAdapter`
- [x] Publishing metadata & assets prepared (`publishing/`)
- [ ] (ACCOUNT) Create developer account at `https://gamemonetize.com`
- [ ] (MANUAL) Build separate `GameMonetizeAdapter.ts` after consulting official GameMonetize SDK docs
- [ ] (MANUAL) Package GameMonetize-specific ZIP & upload to dashboard
- [ ] (APPROVAL) Pass GameMonetize review

---

## 3. Playgama

- [x] Core gameplay decoupled behind `PlatformAdapter`
- [x] Responsive desktop + mobile layout already complete
- [ ] (ACCOUNT) Create developer account at `https://developer.playgama.com`
- [ ] (MANUAL) Integrate official Playgama Bridge SDK in `PlaygamaAdapter.ts`
- [ ] (MANUAL) Upload ZIP & complete qualification testing
- [ ] (APPROVAL) Pass Playgama catalog moderation

---

## 4. CrazyGames

- [x] Core gameplay decoupled behind `PlatformAdapter`
- [x] Initial bundle size is tiny (~1.5 MB uncompressed, far below ~50 MB limit)
- [x] Zero external ads or competing links
- [ ] (ACCOUNT) Create developer account on CrazyGames Developer Portal
- [ ] (MANUAL) Optional Basic Launch: upload standalone ZIP (no SDK required) for 7–21 day soft launch test
- [ ] (MANUAL) Full Launch: implement `CrazyGamesAdapter.ts` with official CrazyGames SDK v3
- [ ] (MANUAL) Prepare additional CrazyGames cover dimensions (`1920×1080`, `800×1200`, `800×800`)
- [ ] (APPROVAL) Pass CrazyGames QA review for Full Launch monetization

---

## 5. Poki

- [x] Core gameplay decoupled behind `PlatformAdapter`
- [x] Clean pause/resume + mute handling ready
- [ ] (ACCOUNT) Apply via *Poki for Developers* portal
- [ ] (MANUAL) Review web-exclusivity terms carefully before committing (may conflict with simultaneous distribution on other web portals)
- [ ] (MANUAL) Implement `PokiAdapter.ts` using official `poki-sdk.js` (`gameLoadingFinished`, `gameplayStart`, `gameplayStop`, `commercialBreak`, `rewardedBreak`)
- [ ] (MANUAL) Validate build using *Poki Inspector*
- [ ] (APPROVAL) Pass Poki manual curation & technical review
