<p align="center">
  <img src="assets/icon.svg" width="72" height="72" alt="NOVAPLAY Logo">
</p>

<h1 align="center">NOVAPLAY — Online Gaming Platform</h1>

<p align="center">
  A modern, fast, browser-based online gaming platform featuring <strong>54+ free playable games</strong> (13 built-in ad-free HTML5 originals + 41+ curated free HTML5 web games), <strong>zero compulsory login</strong>, <strong>2-player friend invites</strong>, and power-user arcade tools.
</p>

---

## Highlights & Features

### 1. Instant Play — Zero Compulsory Login
- **Guest Mode by Default:** Open the site and play any game in one click — no signup walls, popups, or mandatory accounts.
- **Optional Player Accounts:** Click **Login** in the navbar whenever you want to create a profile or sign in:
  - **Guest Mode** stays clean with no level/XP bars or reactions clutter.
  - **Logged-In Mode** starts fresh at **Level 0 (0 XP)** and earns **Gameplay Levels, XP, Achievements, Streaks, Leaderboard rankings, and Game Reactions** purely from actual gameplay.
- **Portable Save Data:** Export your entire profile (favorites, high scores, playlists, XP, achievements) as a `.json` backup and restore it on any device.

### 2. 54+ Free Playable Games
- **13 Built-In Ad-Free HTML5 Originals** (instant load, zero ads, works offline, live score & leaderboard integration):
  1. **Space Swarm Defender** — Retro-modern wave shooter with weapon upgrades, shields, and boss stages.
  2. **Neon Snake Turbo** — Classic snake with turbo boost, combo multipliers, golden orbs, and wall-wrap toggle.
  3. **2048 Volt** — Smooth tile-merging puzzle with 1-step Undo and post-2048 endless play.
  4. **Brick Breaker Pulse** — Neon breakout across stages with multi-ball and wide-paddle power-ups.
  5. **Block Stacker DX** — Tetromino stacker with ghost piece preview, hold slot (`C`), wall kicks, and hard drop.
  6. **Flappy Orbit** — One-button reflex flyer with Bronze/Silver/Gold/Platinum medal tiers.
  7. **Cyber Runner** — Endless neon rooftop runner with double-jump, slide, spikes, and patrol drones.
  8. **Aim Pulse Trainer** — 30-second Blitz & Precision aim lab tracking live accuracy (%) and average reaction time (ms).
  9. **Minesweeper Tactical** — Safe first-click guarantee, Easy/Medium/Hard grids, and mouse/touch Flag Mode.
  10. **Pong Cyber Duel** *(1P / 2P)* — Adaptive AI or Local 2-Player keyboard duel (`W/S` vs `↑/↓`) with spin physics.
  11. **Connect 4 Tactical** *(1P / 2P)* — Minimax AI or 2-Player match with live cross-tab room sync.
  12. **Tic-Tac-Toe Neon** *(1P / 2P)* — Quick head-to-head duels with AI rival or live cross-tab friend room sync.
  13. **Typing Blitz** — Falling cyber-words typing defense tracking real-time WPM and accuracy.
- **41+ Curated Free HTML5 Web Games** across Action, Racing, Arcade, Puzzle, and Shooting, plus a one-click **Sync Live** button (and CLI sync script) to pull fresh free titles from the public GameMonetize catalog.

### 3. Invite Friends to Play 2-Player Games
- **Create Invite Room:** Pick a 2-Player game (*Pong Cyber Duel*, *Connect 4 Tactical*, *Tic-Tac-Toe Neon*, etc.), enter your player name, and generate a unique Room Code (`NP-XXXX`) and direct Invite Link (`?invite=NP-XXXX&game=...&host=...`).
- **1-Click Sharing:** Copy Invite Link, Copy Room Code, WhatsApp, Telegram, Native Share Sheet, or open a second tab directly to test live 2-window play.
- **Join by Link or Code:** Opening an invite link automatically launches the exact game in **2-Player mode** with an active **2-Player Room Banner**, Host vs Friend labels, and real-time cross-tab synchronization via `BroadcastChannel`.

### 4. Tactile Editorial Studio UI & Advanced Features
- **3 Curated Studio Color Palettes:** Opens in **Studio Cream** *(default warm light)*, with one-click live swatch switching to **Graphite Studio** *(hardware dark)* and **Matcha Paper** *(botanical light)* + optional **CRT Scanline** overlay.
- **Interactive 3-Cartridge Editorial Hero & Curated Shelves:** Flip between featured originals inside the hero screen, track the 10-tick LED **Daily Target**, and browse smooth horizontal curated shelves (*Jump Back In* and *Handcrafted Originals*).
- **Catalog View Switcher & Game Dossier Drawer:** Switch between **Gallery**, **Compact Grid**, and **Detailed List** layouts on the fly, and open the slide-over **Game Dossier Quick-Peek Drawer** to inspect controls, tags, and stats without leaving the catalog.
- **Console Monitor Game Stage:** Viewport Aspect Ratio controls (`Fit` / `16:9` / `4:3` / `Cinema`), **Split-Screen Dual-Game Mode**, **Picture-in-Picture Floating Mini-Player**, Theater Mode, True Fullscreen, Zen Focus Dimmer, Live FPS Counter, Session Timer, and **Instant PNG Gameplay Snapshot Capture** on Canvas Originals.
- **Built-In Procedural Audio Deck:** Synthesized Web Audio **Synthwave**, **Studio Lo-Fi**, and **Deep Focus** stations with an animated live frequency equalizer and independent Radio & SFX gain sliders (zero external audio files required).
- **Discovery & Personalization Tools:**
  - **`⌘K` / `Ctrl+K` / `/` Command Palette** for 1-second game launching & quick actions
  - **Arcade Roulette ("Surprise Me")** slot spinner with duration & mode filters
  - **Quick Switchboard** (`1-Min Break`, `2P Couch`, `Puzzle Mind`, `Fast Action`)
  - **Personal Arcade Vault** with Bookmarked Favorites, Recently Played, Custom Playlists, and Personal High Scores
  - **Back to Top** smooth-scroll navigation in the footer

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5, Vite 6
- **Styling:** Tailwind CSS v4 + CSS Custom Properties Theme Engine (`Daylight` / `Obsidian` / `Synthwave`)
- **Icons:** Lucide React
- **Audio:** Procedural Web Audio API Synthesizer (SFX + Built-in Radio)
- **State & Persistence:** React Context + `localStorage` + `BroadcastChannel` (for live 2-player tab sync)

---

## Project Structure

```text
├── assets/                   # Brand SVG icon
├── scripts/
│   └── sync-free-games.mjs   # CLI script to refresh free HTML5 web games catalog
├── src/
│   ├── components/           # Navbar, BentoHero, GamePlayer, InviteFriendModal, AuthProfileModal, etc.
│   ├── context/
│   │   └── ArcadeContext.tsx # App state, Guest/Optional Auth, XP/Levels, Playlists, Theme & Audio prefs
│   ├── data/
│   │   ├── originals.ts      # Metadata for 13 built-in ad-free originals
│   │   ├── achievements.ts   # Unlockable gameplay achievements
│   │   └── freeGamesCatalog.json # Curated free HTML5 web games catalog
│   ├── games/                # 13 playable native HTML5/Canvas/React games + GameRegistry
│   ├── types/                # TypeScript definitions
│   ├── utils/                # Procedural Web Audio engine & SVG cover artwork generator
│   ├── App.tsx               # Main portal shell & routing/modal orchestration
│   └── index.css             # Theme tokens & utility animations
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+ (tested with Node v24)
- **npm** v9+

### Installation & Local Development
```bash
git clone https://github.com/Suryajoshi31/Novaplay-online-gaming-platform.git
cd Novaplay-online-gaming-platform
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Available Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with live reload & free-games feed proxy |
| `npm run build` | Type-check (`tsc -b`) and build optimized production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest + React Testing Library suite (29 unit & integration tests) |
| `npm run sync-games` | Fetch and update `src/data/freeGamesCatalog.json` with fresh free HTML5 web games |

---

## Notes on Ads
- All **13 NOVAPLAY Originals** (`src/games/`) are **100% ad-free** and run locally inside the browser.
- External **Free Web Games** (`src/data/freeGamesCatalog.json`) are embedded via `<iframe>` from free HTML5 game networks (GameMonetize), which may display pre-roll or mid-roll ads inside their own iframe to support game developers.
