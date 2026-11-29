# Epic 4: Modernization & Dependency Upgrades

## 📋 Overview
Replace outdated build processes (like Create React App scripts) with a ultra-fast build tool chain (Vite), update the core libraries (React 18+, MobX 6, Matter-js, p5) to their latest stable configurations, and enable strict TypeScript compile rules.

---

## 🛠️ Features, Stories & Tasks

### Feature 4.1: CRA to Vite Migration
* **Description**: Migrate the project's tooling from Webpack-based `react-scripts` to Vite for sub-second hot module reloading (HMR) and optimized build outputs.
* **User Stories**:
  * **Story 4.1.1**: *As a developer, I want my development server to boot up instantly and reload changes in milliseconds, so my dev loop is highly productive.*
    * [x] **Task 4.1.1.1**: Remove `react-scripts` from `package.json`. — ✅ (commit 9f23dab, before 2026-09-22).
    * [x] **Task 4.1.1.2**: Install `vite`, `@vitejs/plugin-react`, and standard Vite plugins. — ✅ Vite 4 + `@vitejs/plugin-react`.
    * [x] **Task 4.1.1.3**: Relocate `index.html` from `/public` to the project root and update script source paths to link to `/src/index.tsx`. — ✅ `index.html` at the repo root.
    * [~] **Task 4.1.1.4**: Create a valid `vite.config.ts` handling build aliases and proxy rules for the local backend server. — partial: `vite.config.ts` exists (three.js in `optimizeDeps.include`); no backend proxy yet (no backend).
    * [x] **Task 4.1.1.5**: Update scripts in `package.json` to use `vite` commands (`dev`, `build`, `preview`). — ✅ `start`/`build`/`preview` use Vite; plus `vocab:build`, `test:unit`, `test:e2e`, `research:cross-dim`.

### Feature 4.2: Dependency Package Upgrades
* **Description**: Upgrade React, Matter-js, p5, and state management packages to resolve security audits and leverage modern browser APIs.
* **User Stories**:
  * **Story 4.2.1**: *As a developer, I want to use React 18 Concurrent Rendering features and the new `createRoot` API, ensuring we build on modern React patterns.*
    * [x] **Task 4.2.1.1**: Upgrade `react` and `react-dom` to `^18.x.x` or `^19.x.x`. — ✅ React 18.2.
    * [x] **Task 4.2.1.2**: Update entry point `src/index.tsx` to use `createRoot` instead of the deprecated `ReactDOM.render`. — ✅ `createRoot` in `src/index.tsx`.
  * **Story 4.2.2**: *As a developer, I want latest type bindings for Matter.js and p5, avoiding random ts-ignore comments for missing or mismatched types.*
    * [x] **Task 4.2.2.1**: Upgrade `matter-js` and `@types/matter-js`. — ✅ matter-js 0.19 (engine now started with `Runner.run` and stopped on teardown, 2026-09-23).
    * [x] **Task 4.2.2.2**: Upgrade `p5` and `@types/p5`. — ✅ p5 1.6.
    * [x] **Task 4.2.2.3**: Audit and eliminate generic `any` casting or `tsconfig` ignore rules across custom shapes factory wrappers. — ✅ no `any` in the physics/shape code; strict mode on.

### Feature 4.3: UI System & Aesthetics Refresh
* **Description**: Migrate from deprecated `@material-ui/core` (MUI v4) to the latest `@mui/material` (MUI v5) or implement custom styled-components with a neon dark-mode theme to support rich aesthetics.
* **User Stories**:
  * **Story 4.3.1**: *As a player, I want a dark-mode theme with glassmorphism UI cards, clean typography, and glowing borders so the game looks professional and premium.*
    * [x] **Task 4.3.1.1**: Set up custom vanilla CSS tokens (variables) in `src/index.css` for primary, secondary, and accent colors. — ✅ done as theme tokens (2026-09-23): `src/theme/palette.ts` writes CSS variables per theme (dark/light), every text/surface pair WCAG-AA tested.
    * [x] **Task 4.3.1.2**: Design responsive glassmorphism styles for HUD overlays, score panels, and level selector panels. — ✅ glass dashboard HUD, movable and collapsible.
    * [x] **Task 4.3.1.3**: Configure modern typography (e.g., Outfit or Space Grotesk Google Fonts) to replace standard browser sans-serif. — ✅ Outfit (Google Fonts).

### Feature 4.4: Strict TypeScript Compiler Guidelines
* **Description**: Strengthen TS rules to prevent silent compilation defects and promote strict contract enforcement.
* **User Stories**:
  * **Story 4.4.1**: *As a developer, I want the TypeScript compiler to catch missing parameters and implicit `any` assignments, making my refactoring safe.*
    * [x] **Task 4.4.1.1**: Update `tsconfig.json` to enable strict flag configurations: — ✅ `strict: true`.
      * `strict: true`
      * `noImplicitAny: true`
      * `strictNullChecks: true`
      * `noUnusedLocals: true`
      * `noUnusedParameters: true`
    * [x] **Task 4.4.1.2**: Resolve compilation errors arising from the strict flags activation throughout the physics, collision, and rendering services. — ✅ `tsc --noEmit` clean.

### Feature 4.5: Follow-ups found 2026-09-22/23 (roadmap)
* [ ] **Task 4.5.1**: Upgrade Material UI v4 → v5+ (v4 `Tooltip`/`MenuItem` use the deprecated `findDOMNode`, two dev-console warnings under StrictMode).
* [x] **Task 4.5.2** (2026-09-25, via Epic 7 · Task 7.3.1): Sentry now initializes only when a build sets `VITE_SENTRY_DSN`. Originally: initialise Sentry only in production builds; dev errors currently reach the production Sentry project (it rate-limited during a dev session). **Planned in [Epic 7 · Task 7.3.1](epic-7-delivery-operations.md)** (2026-09-25): initialise only when a DSN is configured, upgrade 5 → current major, releases and source maps, fresh key with allowed domains.
* [x] **Task 4.5.16** (found 2026-11-01 by the slow-phone probe; fixed 2026-11-29): a word can go missing when a crowded board comes back from 3D to 2D on a phone-sized screen. 40 → 39 words in 2 of 24 measured runs (emulated Pixel 7), on both the old and the new build. Suspect: a handed-over box spawned near an edge or overlapping another gets pushed out of the board, and out-of-bounds boxes are deleted. Exit: 0 lost in 30 round trips at 40 words (probe `counts`), with an e2e check of the count after 3D → 2D.
  * **2026-11-10, second suspect (code reading, not yet measured):** the letters game's collision handler also runs in the word views. Two word boxes that hit each other hard enough can merge when their concatenation is a vocabulary word or a prefix of one ("air" + "port" → "airport"). Two words leave, one box arrives, so the count drops by one, or by two if the result isn't a known word. A crowded hand-off from 3D spawns boxes on top of each other, which is exactly a hard hit. Merging is documented only for letters mode (Feature 2.14).
  * **Plan:** probe `lostWord.probe.mjs` logs every merge and every vanished word, with its last position, over round trips. If merges explain the loss, run letter merges only in letters mode, with an e2e test (two words dropped on each other in Discovery stay two words). If it's the edge, clamp the hand-off spawns.
  * **2026-11-29, measured** (probe rewritten, since the scratchpad copy was lost; emulated Pixel 7 at 4× CPU, 40 words, 30 round trips with 6 s in 3D each, as the slow-phone probe did; the e2e bundle built and served from `C:`):

    | | Before the fix | After |
    |---|---|---|
    | Words at the end | 38 of 40 | **40 of 40** |
    | Lost in round trips | 1 ("creation", round 24): **over the bottom edge**, last seen at y = 835 on the 839 px canvas, then deleted as out of bounds | 0 |
    | Lost before the first switch | 1 (setup, not tracked) | 0 |
    | Merges during the round trips | 0 | 0 |
    | Merge hook check (air + port dropped on one spot) | 1 merge: the board became `["airport"]` | 0 merges: `["air", "port"]` |

    So the edge caused the losses, and merges are a second, real bug that the random boards rarely hit. A word pair that spells a vocabulary word ("air" + "port") merged in Discovery on every hard hit.
  * **Fix:**
    * `CustomWorld.keepWordsOnBoard`: in the word views, a word pushed past the board edge goes back inside at rest before `Box.show` deletes it (it logs a warning). Letters mode keeps the original rule: a letter that falls off is gone.
    * `CollisionHandler.checkCollision`: merges run only in letters mode (`sandbox`). The word views also no longer load the letters dictionary on their first collision.
  * **Tests:** two new e2e tests ("two words that land on each other stay two words"; "a word pushed past the board edge comes back instead of vanishing"). Both fail on the old bundle (the board became `["airport"]`, and 39 of 40 words) and pass on the fix. Full suite 42 of 42 (1.8 min), unit 388.
  * **Limit:** the rescue didn't fire during the 30 fixed rounds, so "0 lost after" against "1 lost before" is partly chance. The deterministic edge test is the proof.
* [~] **Task 4.5.15** (✅ baseline 2026-11-01, [report](../docs/research/slow-phone-performance.md). Emulated Pixel 7 at 4× CPU with the GPU:
  * steady play holds about 60 fps in 2D and 3D with 40 words;
  * the worst stall is start-up until the vocabulary is ready: 1.2–2.8 s, single freezes up to 800 ms;
  * next is the first 2D → 3D switch: 0.6–1.1 s, worst gap 250–350 ms, against 0.26–0.34 s for a repeat switch, so it's code loading.

  Without a GPU (software GL), both views fall to 23–56 fps.
  * ✅ **F1, instant 3D switch** (2026-11-01, owner: "it looked like the words didn't transfer over when I switched to 3D"): the 3D code preloads in idle time; one shared WebGL renderer with shaders warmed in idle time; the 2D board stays on screen until the 3D world replaces it; the whole board in the first 3D frame.
    * **First switch:** 0.24–0.26 → **0.05–0.12 s** at 1×; 0.36–0.38 → **0.18–0.20 s** at 4×.
    * **Later switches:** about 0.22 → **0.03–0.04 s** at 1×; about 0.24 → **0.07–0.11 s** at 4×.
    * **Preload cost:** one frame of 33–50 ms after start-up.
    * **Test:** a new e2e test (fails on the old build), full suite 40 of 40.
    * Details in the report's "F1 shipped" section.
  * ⬜ **F2:** a source-mapped start-up profile, then split the largest piece, measured against the baseline.

  (started 2026-11-01; owner, 2026-10-18: "important for this app to work well on low resource mobile devices"): measure main-thread work on a slow phone before changing it. Covers the vocabulary load, 2D physics at 40 words, the 2D → 3D switch, and the 3D view at 40 words, on an emulated Pixel 7 at 1× and 4× CPU throttle. Measures: frame rate, frame-gap p95 and maximum, and long-task time per second. Probe: `docs/research/experiments/browser/slowPhone.probe.mjs`; report: `docs/research/slow-phone-performance.md`. Exit: a baseline table, and the worst offender named with a proposed fix measured against this baseline.
* [x] **Task 4.5.14** (2026-10-06, owner: "improve how the single letter drop looks and works so we can't drop too many letters too quickly"): pure `canDrop` (`src/game/letterDrops.ts`): one letter per 220 ms, a drag drops again only 40 px from the last drop, at most 60 pieces on the board (a note asks to merge first). Every letter is a 36 px rounded tile with a bold letter, vowels warm and consonants cool (the A–Z picker matches); merged pieces are sized to their text and appear where the two pieces touched (they used to appear between the original drop points, so merges seemed to jump). Measured: one 80-event drag dropped a letter on almost every event (30 left after merges, 4 tile sizes) → 15 drops, one size. Unit `tests/letterDrops.test.ts`; e2e checks the pacing and the tile size.
* [x] **Task 4.5.13** (2026-10-05, owner: "sometimes everything jumps off the screen and seems to be in the top left"): reproduced on a phone emulation by random finger drags (15 of 20 words NaN after ~50 drags, then Matter's collision detection threw every frame). Cause: Move mode froze every word under the pointer (`setStatic(true)` in a loop) but released only the last; grabbing a frozen word again saved its infinite static mass as its "original", and releasing it gave a moving body infinite mass, so gravity made Infinity × 0 = NaN, and the semantic forces spread it to every word (NaN draws at the top-left corner). The 14 px touch margin made overlapping hits common. Fix: grab only the nearest unfrozen word; a safety net removes and respawns any word whose position, velocity, or mass goes non-finite; molecule bonding no longer looks up members that are being dragged or gone. Stress probe (60 random drags, word adds, size changes) × 3: no NaN, no errors.
* [x] **Task 4.5.12** (2026-10-05, owner play-test on the live site: "the hand motion in 2D should allow me to move the elements around but … the tap interaction is not registering on my mobile device"): p5 1.x never turns a touchstart into mousePressed, so a finger never grabbed a word (taps only worked through emulated mouse events). Touch handlers now drive the same press/drag/release; the canvas cancels emulated mouse events and the browser's pan/zoom (`touch-action: none`); fingers get a 14 px hit margin; a held word stays on the board (dragged past the edge, it was deleted as out of bounds, found by the phone e2e). Dashboard: tap the header to dock it as a small chip in the board's bottom-right corner, tap the chip to restore (owner: "tap to collapse it so it takes up minimal space and docks somewhere"). Phone e2e (Pixel 7): tap selects once, finger drag moves and keeps the word, dashboard docks and restores.
* [ ] **Task 4.5.11** (found 2026-10-04): Rare e2e timing flakes, each passed on rerun (2026-10-05: also "letters mode: … T + H + E" once): "board analogies survive a 2D <-> 3D switch" and "HUD links and the analogies panel focus words" (a focus poll). Local traces are now kept on failure (`test-results/`); next time, read the trace before rerunning, since a rerun overwrites it.
* [x] **Task 4.5.3** (finished 2026-10-04): `tests/gameplay.spec.ts` is now app-shell checks (loads with the vocabulary; a 375 px phone viewport has no horizontal scroll and uncovered mode buttons, and the Guess button works), with screenshots in the test output folder instead of `~/.gemini/...`. The phone check found two real bugs, both fixed: below 768 px the canvas covered the side menu (modes could not be switched on a phone), and the dashboard overflowed by 57 px (score and minimize off-screen) and covered the Guess button. Playwright: 60 s per test, 45 s navigation, local traces on failure, and in CI a `github` reporter so failures appear as annotations readable without `gh auth`. 23 e2e, 285 unit. Earlier: new coverage ✅ 2026-09-24/25: `tests/semanticPlayground.spec.ts` via the dev handle, runs serially, 17/17. Original task: Fix the Playwright e2e suite: `tests/gameplay.spec.ts` writes screenshots to a hard-coded `~/.gemini/...` path and predates the sandbox/timed/3D modes; add e2e coverage using the `window.__lexical` dev handle.
* [ ] **Task 4.5.4**: Remove the Babel `decorators-legacy` plugin from `vite.config.ts` (no decorators remain).
* [ ] **Task 4.5.5** (found by the delivery research, 2026-09-25): Vite 4.5 → current major (4.x is out of support; part of the 37-High `yarn audit` baseline), with `@vitejs/plugin-react` and the Sass modern API (the build prints legacy-JS-API deprecation warnings).
* [x] **Task 4.5.6** (2026-09-27, owner request: "bundle minimization"): Measured with source maps (bytes attributed per package). Main chunk **1,880 KB → 469 KB** (−75%); first-load JS for the 2D game 1,880 → ~1,623 KB (−14%):
  * `@lexical/shared` schemas moved to `zod/mini`: 94 → 28 KB. The server's error handler now checks the core `$ZodError`.
  * Sentry loads only when a DSN is configured: −54 KB, in its own chunk.
  * The letters-mode dictionary loads on the first letter collision: −134 KB, and no more lookup building on every world. ⚠ This dropped the contacts made while it loaded, so the first letters never merged; fixed in Task 4.5.8.
  * The 2D world (p5 + matter-js) is code-split like the 3D world: 1,154 KB chunk; the menu and dashboard render first.

  Guards: the CI budget fails the build if any `index-*.js` exceeds 600 KB; an e2e test checks that the dictionary isn't loaded at startup and loads on letter collisions. All 272 unit tests and 22 e2e tests pass.
* [x] **Task 4.5.7** (2026-10-10, owner: "let's work on getting rid of p5 to slim the bundle"): p5 is gone. `src/matterJsComp/Sketch.ts` (Canvas2D, ~430 lines) implements the ~30 p5 calls the game used with their names and semantics (setup then an animation-frame draw loop with `frameCount`/`frameRate()`; window-level mouse and touch events with canvas-relative `mouseX`/`mouseY`, `false` from a touch handler cancels the browser default; push/pop styles; fill/stroke with CSS, gray, RGB(A), and HSB; rounded `rect`, `line`, multi-line `text`, `textWidth`; device-pixel-ratio canvas). Drawing code changed only its imports. Measured (production builds): 2D world chunk 1,191 → 130 KB (gzip 307 → 42 KB); all JavaScript 3,289 → 2,227 KB (gzip 904 → 637 KB); first 2D canvas on a Pixel 7 over a throttled 9 Mbps / 100 ms link, cache off, median of 3: 1,511 → 1,022 ms. Side effect: words now render in Outfit as intended (p5 had fallen back to a serif font for the font list), matching the 3D labels. All 32 e2e tests pass, including touch drags and letters merging. Original plan: Replace p5 (1,040 KB, not tree-shakable in 1.x) with a thin Canvas2D renderer for the word boxes, threads, and overlays. It is the largest remaining chunk: the 2D world would go from ~1.15 MB to ~120 KB. Measure first-render time before and after.
* [x] **Task 4.5.8** (2026-10-03, owner report: "the original version … where you drop letters and the letters combine … is lost"): Regression from Task 4.5.6. The lazy dictionary was requested on the first letter collision, and that collision (and every other one before the dictionary arrived) was dropped. Letters resting on each other never collide again, so the first letters stayed apart. Merge rules, dictionary, and box physics are unchanged since the original game (diffed against `52c4db3`).
  * Fix (`CollisionHandler`): letters mode fetches the dictionary when it opens (still outside the main bundle), and contacts that arrive before it loads are kept and merged once it does.
  * Measured on fresh pages, drop T, H, E from high on the screen: before, 1 of 3 trials merged anything, and the first contact never did (production-mode bundle); after, 5 of 5 trials merged (all three into "the" in 1 of 5). The remaining misses are the original strength band: an impact deeper than 10 units never merges (`seperationThresholdUpperBound`, unchanged).
  * Guard: e2e test "letters mode: dropped letters combine into words on a fresh page (T + H + E → "the")", 5/5 repeats; the laziness test now checks that the dictionary loads when letters mode opens.
* [x] **Task 4.5.9** (2026-10-03, owner: "letters may not combine … we need to lessen that and I'll try it"): Merge-strength upper bound 10 → 40 (`seperationThresholdUpperBound`). Measured (dev server, fresh pages): letters dropped from high onto each other overlap 10–27 units; T/H/E high drops spelling "the": 1 of 5 at 10 → 5 of 6 at 40. Sprinkling 40 letters at random: 14–17 boxes remain at every bound (10, 25, 40, 1000), so no runaway chain merges; contact overlap p50 ≈ 1.5, p90 ≈ 11. ⬜ Owner play-test.
* [x] **Task 4.5.10** (shipped 2026-10-04, [research](../docs/research/letters-merge-rules.md)): Letters mode builds **prefix-only** merge rules from the game vocabulary plus stopwords (`src/game/letterRules.ts`); the original dictionary is the fallback when the vocabulary fails to load and is no longer downloaded otherwise. Measured (40 sprinkled letters × 4): real words 1.5 → 3.8, fragments 9.3 → 8.0. A cleaner dictionary alone did not help (1.0–1.8): the any-substring rule made the fragments. Merged boxes that carry into Discovery are outlined and listed ("Carries into Discovery: …"). Tests: `tests/letterRules.test.ts`; e2e checks the vocabulary rules, that the dictionary is never downloaded, and the carry list. Original note (roadmap, found while measuring 4.5.9): Sprinkled letters mostly form fragments and abbreviations ("std", "eos", "nm", "pf", "aa"): the merge rule accepts any substring of any word in `combinationOfAllDict` (which includes abbreviations). Consider a cleaner word list for letters mode and scoring only vocabulary words ≥ 3 letters, so the words carried into Discovery (Feature 2.14) are real.
