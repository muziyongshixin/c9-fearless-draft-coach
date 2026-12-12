# Devpost Submission Kit — Cloud9 × JetBrains: Sky's The Limit Hackathon 2026

> Ready-to-paste Devpost form fields, prize category pitches, live URLs, verification metrics, and the dedicated **$1,000 Best AI-Powered Workflow Story** narrative.

---

## Project Metadata

- **Project Title:** `C9 Fearless Draft AI Coach — Bo5 Multi-Game Scouting & Synergy Studio`
- **Tagline (<= 60–120 chars):** `2026 Hard Fearless Bo5 LoL Draft Coach: Cross-Game Lockouts, Pinch-Ban AI, 5-Axis Radar & Jungle Tempo Telemetry.`
- **Target Prize Categories:**
  1. **Category 2 ($6,000 1st / $2,000 2nd): Esports AI Assistant / Scouting & Draft Coach**
  2. **Bonus Prize ($1,000): Best AI-Powered Workflow Story**
- **Built With:** `javascript`, `es-modules`, `nodejs`, `typescript-declarations`, `jetbrains-webstorm`, `html5`, `css3`, `svg`, `chrome-devtools-protocol`, `ffmpeg`
- **GitHub Repository:** `https://github.com/muziyongshixin/c9-fearless-draft-coach`
- **Live Interactive Demo (GitHub Pages):** `https://liyongzhi.xyz/c9-fearless-draft-coach/`
- **Demo Video (GitHub Release v1.0.0 MP4):** `https://github.com/muziyongshixin/c9-fearless-draft-coach/releases/tag/v1.0.0`

---

## Devpost Story Sections (Copy-Paste Ready)

### Inspiration
League of Legends esports entered a new strategic era with **2026 Hard Fearless Draft** in Best-of-5 series: every champion picked by *either* team in Game 1 through Game N is permanently locked out for the rest of the series. By Game 3, 20 meta champions are gone; by Game 4, 30 are gone; by Game 5 (*Silver Scrapes*), 40 champions are unavailable.

Traditional draft tools only look at one game in isolation. They miss the single biggest competitive edge in Fearless Bo5 coaching: **cross-game pool attrition and Phase 2 "Pinch Bans"**—recognizing that Cloud9 already locked ADC (`Ashe`), while 4 S-tier ADCs were locked in Games 1–2, so banning `Corki` and `Jhin` on Blue Ban 4/5 starves the opponent's remaining comfort pool before Phase 2 picks even open. We built **C9 Fearless Draft AI Coach** to put broadcast-grade Fearless Bo5 intelligence directly into coaches' and analysts' hands.

### What It Does
**C9 Fearless Draft AI Coach** is a zero-dependency, real-time League of Legends **2026 Hard Fearless Bo5 Scouting & Draft Studio** featuring:

1. **48-Champion 2026 Pro Meta Engine (`src/draft_engine.mjs`):** Covers all 5 roles (`TOP`, `JGL`, `MID`, `BOT`, `SUP`) with multi-role flex solving (backtracking solver for picks like `Aurora TOP/MID`, `Ambessa TOP/JGL`, `Rumble TOP/MID`, `Poppy SUP/JGL/TOP`, `Corki MID/BOT`, `Ziggs BOT/MID`), exact `AD / AP / True` damage profiles, pairwise pro synergies (e.g., *Nocturne + Orianna Ball Delivery*, *Kalista + Renata Fate's Call*, *Ashe + Braum Frost Lane*), and directional counter edges (*Poppy vs dashes*, *Gwen vs armor tanks*, *Gragas vs Jax*).
2. **2026 Hard Fearless Bo5 Lockout & Pinch-Ban Engine:** Tracks Games 1–5 continuously, locks all 10 picked champions per completed game into an interactive Amber Fearless Lockout Ribbon (`0 -> 10 -> 20 -> 30 -> 40` locked), strictly blocks illegal duplicates/lockouts, and flags `CRITICAL` / `HIGH` **Role Pinch Alerts** per lane.
3. **Live Win Probability Gauge & 5-Axis Composition Radar SVG:** Smooth logistic win-probability bar bounded in `[5%, 95%]` with live factor attribution (`Meta`, `Synergy`, `Counters`, `Damage Mix`, `Objective Tempo`, `Fearless Pinch`) paired with a dual-team SVG pentagon radar (`Early Tempo`, `Teamfight`, `Scaling`, `Damage Balance`, `Objective Control`) and live `AD/AP/True` damage split bars.
4. **Jungle & Objective Tempo Gameplan:** Scores Blue vs Red advantage across **06:00–14:00 Voidgrubs & Herald**, **18:00–25:00 Atakhan & 3rd Drake**, and **28:00+ Baron & Elder** with automatic coaching bullets.
5. **Top-3 AI Pick & Pinch-Ban Recommender (1-Click Execution):** Evaluates every legal champion for the active turn, surfacing exact Win Prob delta, Synergy/Counter boosts, AP/AD balance fixes, and **Fearless Pinch Ban** badges with coach rationale.
6. **Pro Coach Scouting Brief Exporter:** Generates formatted Visual, raw **Markdown**, and **JSON** post-draft briefs ready for Discord, Notion, or coaching binders.

### How We Built It
- **Pure ESM Core (`src/draft_engine.mjs`) + Typed JetBrains Contract (`types/draft_engine.d.ts`, `tsconfig.json`):** Zero external runtime dependencies so the exact same engine runs inside Node.js (`src/server.mjs`), the automated test suite (`node --test`), AND directly inside the browser on static GitHub Pages (`scripts/build_pages.mjs` -> `docs/index.html`).
- **Broadcast-Grade Cloud9 UI (`public/index.html`):** Designed in Cloud9 electric cyan (`#00AEEF`), deep obsidian (`#050912` / `#0F1A2E`), crimson Red Side (`#FF3B5C`), and Fearless amber gold (`#F5A623`), precision-engineered for 1280×720 broadcast screens without layout overflow.
- **Automated Visual & Functional Verification:** Built a 14-test `node:test` suite covering all engine math, Fearless Bo5 invariants, and live HTTP API integration, plus a headless Chrome DevTools Protocol (CDP) recorder (`scripts/record_demo.mjs`) that captures pixel-exact 1280×720 screenshots and encodes our H.264 demo video via `ffmpeg`.

### Challenges We Ran Into
1. **Mid-Draft Pick-Count Asymmetry Bias:** Early prototypes summed raw champion tier scores per side, causing artificial +12% win-probability spikes whenever one team temporarily held 4 picks vs 3 during Phase 2. Switching to **value-over-replacement normalization** and graduating full-AD/full-AP damage-mix penalties from gentle warnings at 3 picks to full penalties at 4–5 picks produced smooth, LCK/LCS-realistic live win-probability telemetry.
2. **Zero-Overflow 720p Broadcast Density:** Fitting a Bo5 Series Tracker, 20-champion Fearless Lockout Strip, Blue/Red 5-ban + 5-pick boards, Win Prob Gauge, 5-Axis Radar SVG, Jungle/Objective Tempo panel, Top-3 AI Recommendations, *and* the 48-champion searchable grid into a crisp 1280×720 frame required `minmax(0, ...)` CSS Grid tracks and automated visual QA via headless Chrome screenshots to catch and eliminate subtle text overflow.

### Accomplishments That We're Proud Of
- **True Multi-Game Fearless Intelligence:** Clicking **"⚡ Sim Game 3 Fearless"** immediately drops judges into a tied 1–1 Cloud9 Bo5 with 20 locked champions and recommends **Fearless Pinch Banning `Corki` & `Jhin`** on Blue Ban 4/5 before counter-picking `Gragas` into `Jax` and closing with `Hwei` for a balanced 47% AD / 53% AP winning draft (`63.0%` C9 win prob).
- **100% Zero-Dependency Portability:** Runs identically via `npm start`, REST API, and static GitHub Pages (`docs/index.html`) with 14/14 automated tests passing in ~145ms.

### What We Learned
- Modeling **cross-game role depth** changes drafting priorities dramatically compared to single-game heuristics—denying the opponent's 2nd-to-last S-tier marksman in Game 3 creates more series equity than banning a generic high-winrate flex.
- Pairing deterministic domain simulation with automated visual screenshot inspection catches UI regressions immediately during rapid AI-assisted iteration.

### What's Next
- Live Riot Esports / GRID Esports Series State API ingestion so pro analysts can sync real-time tournament lobbies into the Bo5 tracker automatically.
- Per-player comfort pool weighting (e.g., weighting Blaber's jungle comfort or opponent mid-laner champion mastery alongside global meta strength).
- Multi-branch Monte Carlo lookahead search for Games 4–5 Fearless planning ("If we pick Orianna in Game 2, what happens to our mid-pool synergy in Game 4?").

---

## Dedicated Section: Best AI-Powered Workflow Story ($1,000 Bonus Prize)

> **How JetBrains-Compatible Tooling, Typed Pure-ESM Architecture, and Closed-Loop Automated Verification Accelerated Our Build From Concept to Broadcast-Ready Studio**

Rather than using AI as a blind code-dumping shortcut, we engineered a **closed-loop, test-and-visual-verified AI development workflow** designed around JetBrains IDE best practices:

1. **Contract-First Modular Design with JetBrains TypeScript Declarations (`types/draft_engine.d.ts` + `tsconfig.json` + `.run/`):**
   - We separated all esports domain logic into a single pure, framework-free ES module (`src/draft_engine.mjs`) paired with strict `.d.ts` type definitions and shared JetBrains `.run/Draft Engine Tests.run.xml` & `.run/C9 Broadcast Studio.run.xml` configurations.
   - This gave both human engineers in WebStorm/IntelliJ IDEA and AI coding iterations an explicit, unambiguous contract—eliminating hallucinated property names across the REST server, frontend renderer, static GitHub Pages builder, and test suite.

2. **Simulation-Driven Calibration Loop (Catching Real Domain Bugs Early):**
   - Immediately after implementing the 48-champion meta engine, our AI workflow ran a full automated **Game 3 Phase 2 self-play simulation** (`node -e ...`) printing turn-by-turn win probabilities and Top-3 AI recommendations.
   - That simulation immediately exposed two subtle quantitative flaws that code review alone would miss: (a) raw tier summation inflated ban threat deltas by +14% when one team temporarily had 4 picks vs 3, and (b) applying full AD/AP penalties at 3 picks prematurely flagged a standard `JGL + BOT + SUP` opening as a "Full-AD Trap."
   - We recalibrated to replacement-baseline scoring and graduated pick-count scaling, then re-ran the simulation until Game 3 self-play produced an authentic pro sequence (`Corki` Pinch Ban -> `Syndra` Counter-Pinch Ban -> `Jhin` Pinch Ban -> `Jax` Pick -> `Gragas` Counter-Pick fixing AP mix -> `Hwei` Mid finisher!).

3. **Invariant-Locked Automated Test Suite (`node --test`, 14/14 Pass in ~145ms):**
   - Every core claim is locked behind deterministic assertions: exact 48-champion referential integrity (every synergy/counter target exists, every damage profile sums to `1.0`), exact Fearless lockout counts across Games 1→5 (`0 -> 10 -> 20 -> 30 -> 40`), strict `[5%, 95%]` probability bounds, full-AD penalty monotonicity, recommender determinism, and live ephemeral-port HTTP API tests.

4. **Visual QA Feedback Loop via Headless Chrome CDP (`scripts/record_demo.mjs`):**
   - Instead of assuming CSS looked clean, we wrote a zero-dependency Chrome DevTools Protocol capture script (`--preview-only`), rendered the live studio at exact `1280×720`, and visually inspected the PNG frame before recording the final demo video.
   - Visual inspection immediately caught a CSS Grid `1fr` track expansion bug where the *Jungle & Objective Tempo* card overflowed toward the Red Side panel and top-bar buttons wrapped onto two rows. Switching to `minmax(0, ...)` grid tracks, compacting the 5-axis radar bars, and re-verifying the updated PNG produced a razor-sharp, single-row broadcast interface verified pixel-by-pixel.

5. **Single-Source-of-Truth Zero-Backend Deployment (`scripts/build_pages.mjs`):**
   - One command (`npm run verify`) runs all 14 tests and compiles the live engine directly into standalone `docs/index.html` for GitHub Pages—guaranteeing zero drift between the local Node server, the test suite, the recorded video, and the live judge-facing web app.
