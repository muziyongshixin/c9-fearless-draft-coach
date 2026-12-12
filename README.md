# C9 Fearless Draft AI Coach — Bo5 Multi-Game Scouting & Synergy Studio

![C9 Fearless Draft AI Coach Preview](docs/preview.png)

> **Cloud9 × JetBrains: Sky's The Limit Hackathon 2026** — Built for **Category 2 (Esports AI Assistant / Scouting & Draft Coach)** and the **$1,000 Bonus Prize (Best AI-Powered Workflow Story)**.

**Live Interactive Studio (GitHub Pages — Zero Backend Required):** [https://liyongzhi.xyz/c9-fearless-draft-coach/](https://liyongzhi.xyz/c9-fearless-draft-coach/)  
**30-Second 720p HD Broadcast Demo Video:** [GitHub Release v1.0.0](https://github.com/muziyongshixin/c9-fearless-draft-coach/releases/tag/v1.0.0)

---

## Why 2026 Hard Fearless Draft Breaks Legacy Drafting Tools

Starting in the 2025–2026 global pro League of Legends seasons, **Hard Fearless Draft** permanently locks out every champion picked by **either** team in previous games of a Best-of-5 series:

- **Game 1:** 0 locked champions (48/48 meta pool open)
- **Game 2:** 10 champions permanently locked
- **Game 3:** 20 champions permanently locked — top-tier ADC and Jungle pools start thinning
- **Game 4:** 30 champions permanently locked — **Role Pinch-Ban** warfare decides series
- **Game 5 (Silver Scrapes):** 40 champions permanently locked — deep pocket picks & cross-role flexes rule

Legacy single-game draft calculators evaluate Game 3 as if Game 1 and Game 2 never happened. **C9 Fearless Draft AI Coach** models the entire 5-game series state, tracks cross-game lockouts in real time, quantifies role-pool starvation, and tells coaches *both* **what maximizes win probability right now** and **which Phase 2 Pinch Ban starves the opponent's remaining unpicked roles**.

---

## Key Capabilities

| Module | What It Delivers |
|---|---|
| **48-Champion 2026 Competitive Meta Engine** (`src/draft_engine.mjs`) | Pure zero-dependency ESM model across `TOP` (10), `JGL` (10), `MID` (10), `BOT` (9), `SUP` (9) with authentic flex-role solving (`Aurora TOP/MID`, `Ambessa TOP/JGL`, `Rumble TOP/MID`, `Poppy SUP/JGL/TOP`, `Corki MID/BOT`, `Ziggs BOT/MID`), damage splits (`AD/AP/True`), 5-axis ratings, explicit pro combo synergies, and lane/comp counter edges. |
| **2026 Hard Fearless Bo5 Lockout & Pinch Analyzer** | Automatically carries every picked champion from Games `1..N-1` into the global lockout ribbon, enforces zero duplicate picks/bans, and dynamically raises `WATCH` / `HIGH` / `CRITICAL` **Role Pinch Alerts** when a role drops to `<= 3` S/S+ picks left. |
| **Live Win Probability & 5-Axis Composition Radar** | Logistic win-probability telemetry bounded cleanly in `[5%, 95%]` with transparent factor deltas (`Meta`, `Synergy`, `Counters`, `Damage Mix`, `Objective Tempo`, `Fearless Pinch`) + custom SVG 5-axis radar (`Early Tempo`, `Teamfight`, `Scaling`, `Damage Balance`, `Objective Control`). |
| **Jungle & Objective Tempo Gameplan** | Quantifies Blue vs Red control across **06:00–14:00 Voidgrubs & Herald**, **18:00–25:00 Atakhan & 3rd Drake**, and **28:00+ Baron & Elder** with actionable jungle pathing callouts. |
| **Top-3 AI Pick & Pinch-Ban Recommender** | Deterministic 1-click recommendations ranked by win-prob delta, combo synergy, counter leverage, AP/AD damage-mix repair, and **Fearless Pool Starvation** value when the opponent's open role is critically thin. |
| **Pro Coach Scouting Brief Exporter** | Instant formatted visual brief + raw **Markdown** and **JSON** export ready for coaching desks, Discord war rooms, or Notion scouting binders. |

---

## Architecture

```mermaid
flowchart LR
    UI["Cloud9 Broadcast Studio UI<br/>(public/index.html & docs/index.html)"]
    API["Zero-Dependency HTTP API<br/>(src/server.mjs)"]
    ENG["Pure ESM Fearless Draft Engine<br/>(src/draft_engine.mjs)"]
    TESTS["14 Automated Verification Tests<br/>(test/draft_engine.test.mjs)"]
    JB["JetBrains WebStorm / IDEA Config<br/>(types/*.d.ts + .run/*.run.xml)"]

    UI -->|"In-Browser ESM / Static Bundle"| ENG
    API -->|"REST /api/evaluate, /recommend, /brief"| ENG
    TESTS -->|"node --test"| ENG
    TESTS -->|"HTTP Integration"| API
    JB -.->|"Type Checking & 1-Click Run"| ENG
```

---

## Quick Start (Zero Dependencies — Node 20+)

```bash
git clone https://github.com/muziyongshixin/c9-fearless-draft-coach.git
cd c9-fearless-draft-coach

# 1. Run the 14-test verification suite (engine invariants + live HTTP API)
npm test

# 2. Launch the Cloud9 Broadcast Studio locally at http://127.0.0.1:3909
npm start

# 3. Rebuild standalone zero-backend GitHub Pages bundle (docs/index.html)
npm run build:pages
```

### REST API Endpoints (`src/server.mjs`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service status, version, champion pool count, and active Fearless rule set |
| `GET` | `/api/champions` | Full 48-champion 2026 competitive meta dataset + 20-step draft sequence |
| `GET` | `/api/presets?id=game3_fearless_pinch` | Load pre-built Bo5 presets (`game3_fearless_pinch`, `game4_match_point`, `game1_fresh`) |
| `POST` | `/api/evaluate` | Evaluate any Bo5 `seriesState` -> win probability, 5-axis radar, pinch alerts, tempo plan |
| `POST` | `/api/recommend` | Compute deterministic Top-3 AI Pick or Ban recommendations for the active turn |
| `POST` | `/api/brief` | Generate structured JSON and Markdown Pro Coach Scouting Briefs |

---

## JetBrains-Ready Workflow & Automated Verification Story

Built specifically with JetBrains IDE ergonomics and fast automated verification in mind:

- **Typed ESM Surface (`types/draft_engine.d.ts` + `tsconfig.json`)**: Full TypeScript declaration coverage over zero-dependency ESM modules so WebStorm / IntelliJ IDEA delivers strict autocomplete, hover types, and refactor safety without bundler overhead.
- **Shared JetBrains Run Configurations (`.run/`)**: Drop-in `.run/Draft Engine Tests.run.xml` and `.run/C9 Broadcast Studio.run.xml` let judges and engineers run the entire test suite or start the broadcast server with a single click.
- **Deterministic Invariant Testing (`npm test`)**: 14 automated tests using Node's built-in `node:test` runner validate all 48 champion profiles, exact Bo5 Game 1→5 Fearless lockout counts (`0 -> 10 -> 20 -> 30 -> 40`), zero-duplicate draft guards, `[5%, 95%]` probability bounds, full-AD damage-mix penalties, synergy/counter directionality, recommender ranking determinism, and live HTTP API integration.

---

## License

MIT © 2026 leonx
