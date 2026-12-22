# HTML5 Platform Distribution Comparison

Prepared for **Parcel Panic: Night Shift (`v1.0.0`)**.  
*Always verify latest commercial terms, payout minimums, and SDK versions in each portal's official documentation before signing or submitting.*

| Dimension | GamePix | GameMonetize | Playgama | CrazyGames | Poki |
|---|---|---|---|---|---|
| **Required SDK** | **GamePix SDK v3** (`gamepix.sdk.js`) | GameMonetize SDK | **Playgama Bridge SDK** | **CrazyGames SDK v3** (optional for Basic Launch) | **Poki SDK** (`poki-sdk.js`) |
| **Adapter Status Here** | **Implemented** (`GamePixAdapter.ts`) | Architecture ready (`PlatformAdapter`) | Architecture ready (`PlatformAdapter`) | Architecture ready (`PlatformAdapter`) | Architecture ready (`PlatformAdapter`) |
| **Build Format** | `.zip` with `index.html` at root, relative paths | `.zip` / hosted URL | `.zip` with `index.html` at root | `.zip` with `index.html` at root | `.zip` / Poki upload |
| **Technical Limits** | Self-contained, relative paths, no external links/branding, manual lifecycle recommended, pause+mute required on ad | Ad-integrated HTML5 build; lighter curation | Cross-platform wrapper across 25+ web environments | Initial load well under ~50 MB unzipped; responsive aspect ratios; QA checklist | Strict performance/size budget; Poki Inspector compliance; no external links or competing ads |
| **Submission Procedure** | Partner Dashboard (`partners.gamepix.com`) draft → assets → upload ZIP → review | Self-publish via GameMonetize dashboard | Upload ZIP on `developer.playgama.com` → qualification → catalog | Two-stage: Basic Launch (7–21 days, no ads) → Full Launch (SDK + QA) | Apply & submit via *Poki for Developers* portal → manual curation + Inspector |
| **Monetization Options** | Interstitial (`ads.interstitial()`) & optional Rewarded (`ads.reward()`) | Integrated display/video ads | Unified cross-network ad & monetization routing | Interstitial, rewarded, banners, optional IAP (Xsolla) | Commercial breaks & rewarded breaks (no external ads) |
| **Distribution Terms** | GamePix catalog + partner distribution network | Broad HTML5 embed/syndication network | Syndication to 100+ partner channels via single build | Direct CrazyGames audience + embed network | Direct Poki.com flagship audience |
| **Exclusivity** | Varies by contract/deal (confirm before signing) | **Non-exclusive** | **Non-exclusive by default** | **Non-exclusive** (accepts live web games) | **Favors web-exclusive** agreements (negotiated case by case) |
| **Revenue / Payment** | Revenue share per partner agreement (confirm current terms in dashboard) | Standard ~45% dev share reported on integrated ads | Tiered net revenue share (reported 70%–90% by traffic origin) | Revenue share enabled on Full Launch | Negotiated publishing / rev-share or flat-fee contract |
| **Review Process** | Manual QA + SDK/policy review | Light automated/manual review | Fast moderation (often ~24 hours) | Metrics soft-launch + QA for Full Launch | High-bar manual curation & retention evaluation |

## Clean Multi-Platform Architecture

All portal integrations plug into [src/platform/PlatformAdapter.ts](file:///Users/akayr/Downloads/DEV/GAMES/parcel-panic/src/platform/PlatformAdapter.ts) without altering core gameplay:

- `src/platform/GamePixAdapter.ts` — Active official **GamePix SDK v3** integration
- `src/platform/NoOpAdapter.ts` — Local / standalone fallback
- Future adapters (`PokiAdapter.ts`, `CrazyGamesAdapter.ts`, `PlaygamaAdapter.ts`, `GameMonetizeAdapter.ts`) only need to implement the same interface and be swapped in `src/platform/index.ts`.
