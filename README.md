# Fictionary — Dark Gothic TCG Frontend

Frontend client for **Fictionary** (The Debating Society, NIT Durgapur), redesigned as a playable **Dark Gothic Trading Card Game / CCG** experience inspired by Dark Gothic TCG/CCG Vol. 13.

All backend API contracts (`src/utils/APIendpoints.js`), OAuth flows, `UserContext` interfaces, and route guards remain untouched.

---

## Tech Stack

- **Framework:** React 18 + Vite 5 + React Router 6
- **Styling:** Tailwind CSS 3 + CSS Modules / custom CSS tokens
- **Animation & Motion:** GSAP (`gsap.context()` with reduced-motion support) + CSS keyframe transitions
- **3D / Ambient Effects:** Three.js (lightweight ember/sigil backdrop with DPR capping & cleanup) + layered CSS/SVG cathedral atmosphere
- **Icons & Auth:** Lucide React, `@react-oauth/google`, `react-toastify`

---

## Getting Started

```bash
npm install
npm run dev
```

### Build & Preview

```bash
npm run build
npm run preview
```

### Environment Variables

Create a `.env` file in the project root (ignored by Git):

```env
VITE_API_HOST=http://127.0.0.1:8000
VITE_REACT_API_CLIENTID=your_google_oauth_client_id
```

---

## Routes

| Path | Page | Description |
| --- | --- | --- |
| `/` | Home | Existing refactored atmospheric entry menu (preserved as design reference) |
| `/sign-in` | Login | Fanned-card Relic Gate with Google OAuth & status feedback |
| `/start` | Start Page | Post-login sanctum entry screen with **Start Game** button into `/play` |
| `/play` | Play Arena | 2-column tabletop quiz HUD, 12-seal progress bar, oracle hint ritual |
| `/leaderboard` | Hall of Legends | Scroll-morph Sovereign standings with resilient avatar loading |
| `/powerups` | Your Hand | Owned power-up cards with 3D tilt frames & invoke actions |
| `/powerupshop` | The Vault | Purchasable power-up cards with coin balance & deck switcher |
| `/updates` | Chronicles Feed | Rune-spined live battle ledger for relic invocations |
| `/rules` | Codex of Laws | Dedicated interactive multi-chapter rules grimoire page |
| `/game-finished` | Finale | Ceremonial end-of-event plaque with fanned gothic card backs |

---

## Summary of Changes

### 1. Design System & Typography (`index.html`, `tailwind.config.js`, `src/index.css`)
- Centralized matte obsidian / antique gold / muted crimson / parchment CSS tokens (`--bg-void`, `--surface-obsidian`, `--border-gold`, `--accent-crimson`, `--text-parchment`).
- Paired **Cinzel Decorative** / **Cinzel** display & title fonts with **Crimson Pro** body text and **JetBrains Mono** (`tabular-nums`) for timers, scores, and counts.
- Mobile-first layout baseline: `100dvh`, `overflow-x: clip`, `>= 44–50px` tap targets, fluid `clamp()` typography, and global `@media (prefers-reduced-motion: reduce)`.

### 2. Shared UI & Game Primitives
- **`src/components/ui/CardFrame.jsx` & `CardFrame.css`** — Reusable Dark Gothic TCG frames with beveled borders, inline SVG corner filigree, diamond pips, scroll banner headers (`CardBanner`), and optional foil sheen.
- **`src/components/ui/StatePanel.jsx` & `StatePanel.css`** — Unified **Arcane Deck Ritual** loading animation (3 fanning/floating relic cards over a rotating rune seal, glowing gem, and rising sparks) plus empty/error crest states.
- **`src/components/ui/AmbientBackdrop.jsx`** — Reusable, battery-friendly Three.js WebGL ambient layer (capped `devicePixelRatio <= 1.5`, pauses when tab is hidden, disposes cleanly on unmount).
- **`src/components/game/IntroCurtain.jsx` & `IntroCurtain.css`** — Once-per-session opening Sanctum doors reveal (click/tap to skip).
- **`src/components/game/PageTransition.jsx` & `PageTransition.css`** — GSAP obsidian-and-gold veil wipe between route changes.
- **`src/components/game/TiltCard.jsx` & `TiltCard.css`** — Pointer-tracked 3D card tilt with dynamic gold glare (disabled on touch devices and reduced motion).
- **`src/components/game/SanctumAtmosphere.jsx` & `SanctumAtmosphere.css`** — Global layered Gothic Cathedral backdrop behind all navbar routes (visible realm artwork, lancet stone arch SVGs, rotating 24-tick astrolabe rose window, volumetric god-rays, corner brazier firelight pools, drifting mist, 34 multi-colored rising sparks, vellum grain, and distinct color washes per route).

### 3. Shared Navigation Shell (`src/components/Navbar/`)
- Desktop matte obsidian top crest bar with antique gold rule and gliding active-route indicator.
- Mobile (`< 820px`) compact top bar + fixed thumb-friendly bottom dock (`Play`, `Ranks`, `Cards`, `Shop`, `Feed`) with safe-area padding + collapsible grimoire drawer.
- Direct route link to `/rules` (**Codex**) instead of a popup dialog.

### 4. Page-by-Page Redesign
- **Home (`src/pages/Home/`):** Preserved existing refactored design; updated post-login redirect to `/start`.
- **Login (`src/pages/Login/`):** Fanned gothic card backs framing a 3D `TiltCard` Relic Gate, rotating dashed sigil ring, clear OAuth/redirect status banner, loading/disabled button state, and redirect to `/start` on login.
- **Start Page (`src/pages/Start/`):** New post-login landing page featuring 3 readiness plaques (`12 Trials`, `Oracle Clues`, `Arcane Relics`), prominent **Start Game** CTA routing to `/play`, and quick links to Rules and Leaderboard.
- **Play Arena (`src/pages/Play/`):**
  - Restructured into a **2-column tabletop layout** (stacks cleanly on mobile) with a 12-diamond **Trial Progress** bar.
  - Active Trial Card has **no mouse glare/tilt effect** so reading and typing stay distraction-free.
  - Command Deck includes live status indicator, **Oracle Hint Crystal**, high-contrast `17px` input, **Cast Answer** button with shake feedback on wrong answers, and 2×2 quick-action links.
  - **Hint Reveal (`HintModal.jsx`):** Replaced plain dialog with a **3D Oracle Card Flip Ritual** (sealed face-down card → wax seal burst → 3D Y-axis flip → revealed clue card).
- **Power-Ups & Shop (`src/pages/cards/`):** Added **Your Hand / The Vault** HUD switcher bar, live count pill (`tabular-nums`), coin balance medallion, staggered GSAP card reveals, and 3D `TiltCard` framing around the existing card artwork.
- **Chronicles Feed (`src/pages/cards/Updates.jsx`):** Restyled as a rune-spined live battle ledger with pulsing `Realm Active` indicator and scroll nodes.
- **Rules (`src/pages/Rules/RulesPage.jsx`):** New dedicated interactive **Codex of Laws** page with 4 switchable chapters (`The Trial`, `Scoring`, `Power Cards`, `Hints`), stat-orb rule plaques, and Quick Oath sidebar.
- **Leaderboard (`src/pages/Leaderboard/`):** Opened background to show `SanctumAtmosphere`, swapped spinner to `StatePanel`, added `44px` button targets, and fixed user avatar rendering (`referrerPolicy="no-referrer"`, relative URL resolution against `endpoints.BASE_URL`, and `onError` fallback to the initial crest).
- **Game Finished (`src/pages/finish/`) & 404 (`src/App.jsx`):** Ceremonial fanned-card finale plaque and styled 404 Lost Folio fallback.
- **Timer (`src/components/Timer/Timer.module.css`):** Crisp `tabular-nums` antique gold & ivory styling.

---

## Customizing Power-Up Cards

- **Artwork:** Replace the `.png` files in `public/assets/` (`TesseractFold.png`, `NonEuclidAnchor.png`, `ObserverParadox.png`, `MobiusLoop.png`, `DimensionShear.png`, `FracturedManifold.png`).
- **Titles & Index Mapping:** Update `CARD_UI_MAP` in both:
  - `src/pages/cards/PowerUpsView.jsx`
  - `src/pages/cards/PowerUpShopView.jsx`
  *(Note: verify both files use the same `0`–`5` index order as your backend `/api/cards/` response.)*
- **Descriptions, Costs & Availability:** Served dynamically by the backend `GET /api/cards/` endpoint.

---

## Notes

- Run `npm run build` to verify the production bundle before deploying.
- `npm run lint` reports pre-existing repo-wide `react/prop-types` and unused `React` import rules from `eslint.config.js`, plus an unused legacy variable (`bg`) in `src/pages/LoggedInPage.jsx`.
