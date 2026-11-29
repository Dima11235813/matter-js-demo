# Lexical Fountain (matter-js-demo)

<!-- workspace-harness-pointer: see D:\GDrive\proj-mgmt\workspace-harness-adoption.md -->

<!-- workspace-comms-pointer: see D:\GDrive\proj-mgmt\comms\README.md -->
> **Workspace channel.** Anything that crosses a project boundary — a harness rule that does not
> fit, a shared-machine or Google Drive problem, a git or storage finding other projects should
> hear — goes to the workspace manager as one dated file in
> [`D:\GDrive\proj-mgmt\comms\matter-js-demo\`](file:///D:/GDrive/proj-mgmt/comms/matter-js-demo/)
> (format in the README; never edit a file the other side wrote). At the start of a session, read
> what is addressed to you: `py -I D:\GDrive\proj-mgmt\comms\scripts\comms_index.py --for matter-js-demo`

## Shared machine — workspace harness

This project shares one machine with ~40 others. The workspace harness at
[`D:\GDrive\AGENTS.md`](file:///D:/GDrive/AGENTS.md) **takes precedence over local convenience**:

- **Ports** — claim a block in [`local-ports.md`](file:///D:/GDrive/proj-mgmt/inventory/local-ports.md)
  before binding. Never use framework defaults (3000, 4173, 4200, 5173, 8080…).
  Bind `127.0.0.1` unless LAN exposure is deliberate and recorded in the registry.
- **Resources** — ceilings and pacing in [`local-resources.md`](file:///D:/GDrive/proj-mgmt/inventory/local-resources.md).
  **Never drive a resource to 100%; a slower batch beats a burst.**
- **What stays off Google Drive** ([`what-stays-off-google-drive.md`](file:///D:/GDrive/proj-mgmt/docs/what-stays-off-google-drive.md),
  2026-10-31). `D:\GDrive` is a mirrored My Drive with no folder exclusions: every file is queued for upload, and agent
  worktrees full of `node_modules` jammed Drive for three weeks. Never create inside `D:\GDrive`:
  - **agent worktrees:** no `.claude/worktrees/`, and no `isolation: "worktree"` for agents in this project (this project's
    settings and skills don't use worktree isolation; keep it that way, or point it at `C:`/`F:\ai\`);
  - **`node_modules` or other package trees:** they stay junctions into `C:\dev-store\matter-js-demo\` (lesson below), and a fresh install goes there too, never into a real `node_modules` under `D:\GDrive`;
  - **build output, caches, virtual environments** (`dist`, `dist-e2e`, `.next`, `.cache`, `.venv`, `__pycache__`, test
    output): build and test into the scratchpad on `C:` (`--outDir`, Playwright `--output`);
  - **logs and temp files.**

  `.git` stays, packed with `gc.auto 0`. Anything that would put more than ~1,000 new files under `D:\GDrive` is a
  workspace question: write to the comms folder first.

Before any dev server, build, or job touching many files:

```powershell
powershell -ExecutionPolicy Bypass -File D:\GDrive\proj-mgmt\inventory\scripts\preflight-resources.ps1 -Port <your-port>
```

Exit non-zero means **wait**, not "proceed carefully".

> **Why.** On 2026-10-10 `D:` — a 7200 rpm HDD holding every project — ran at 94% active with
> 41.6 ms response while delivering about **5% of its sequential capability**. Saturating it made
> it *slower*. Three real-time antivirus engines also inspect every file touch, so budget any
> pass over `node_modules` or `.git` accordingly, and keep scratch on `C:` or `F:\ai\`.

> **Done for this project (2026-10-10).** Block **41940–41959** is claimed in the registry
> (it was port 3000 on `0.0.0.0`, a banned default). Assignments live in `ports.config.ts`:
> **41940** Vite dev · **41941** API · **41942** `vite preview` (CI-mode e2e) · **41943** local
> production check · **41944–41945** scratch previews (bundle and render measurements) ·
> 41946–41959 spare. Everything binds `127.0.0.1` with `strictPort` (never fall back to another
> port). LAN exposure is deliberate only for the owner's phone play-tests (`yarn dev --host 0.0.0.0`,
> recorded in the registry's *Long-running by design* table) and stops when the session ends.

## Session routine (what worked, 2026-10-10 → 10-23)

1. **Dependencies**: `node_modules`, `server/node_modules`, and `packages/shared/node_modules` are junctions into `C:\dev-store\matter-js-demo\` (lesson below). Check them first: `(Get-Item -Force node_modules).Target` must print a folder that exists. If they are missing or stale, ask before reinstalling (a workspace sweep removed them once; a rename of the store left them dangling once).
2. **Preflight** before any server, build, test run, or experiment; read the rows (the antivirus row always breaches). Run it as **its own step** and decide before starting the job: chained in one command with the job, it only reports (on 2026-10-23 the final checks ran while it showed `D:` at 98.8% and RAM under the floor). For unattended waits, use a loop that exits only when the rows clear. **Exit codes (2026-11-22, workspace rule 13):** 1 = a ceiling is breached, wait; **2 = a row reads `UNKNOWN` (a ceiling could not be measured), which is not clearance either**. Pass **`-Gpu`** before any GPU job (the slow-phone probe with `GPU=1`, WebGL measurements); without it the GPU row is information only. A `STATUS.md` headline is not the present: check its expiry line or run the tool.
3. **Test without a file watcher** when other projects hold the `D:` ceiling: `yarn test:unit`; `yarn build:e2e` then `CI=1 E2E_SERVER=preview npx playwright test` (about 2 min). Play-tests: the built game on 41942 (lesson below).
4. **One heavy job at a time**: long experiments run in the background; pilots first (they write to the OS temp folder, never the committed results).
5. **Own what you start**: after any TaskStop, list this repo's node processes and stop leftovers; before reporting done, check that nothing listens on 41940–41959 and that no `.git/index.lock` is left.
6. **Claims**: before telling the owner something syncs, deploys, or is measured, check the code or the result file (the play log never syncs; a claim to the contrary had to be corrected).
7. **This repository's `.git` is ours to manage** (owner, 2026-10-24; channel message `comms/matter-js-demo/2026-10-24-01`). `git config --get gc.auto` must print `0`: no automatic gc on a Drive-synced repo; pack deliberately, only while Drive for desktop is off or settled, never during a sync, plain `git gc` only (no `--aggressive`, no `--prune=now`), with the replicas up to date first (`-Check`). No `robocopy` of `.git` beforehand (owner, 2026-10-31: the git remotes on `F:`/`H:` are the better safety net). Log the gc outside the tree (`%LOCALAPPDATA%\gdrive-ops\git-gc\`), then `fsck --full`, `count-objects -v`, and push the replicas again. 2026-10-31: 50 → 0 loose objects, 230 → 131 files in `.git`. Replicas: `backup-f` / `backup-h` (`F:` and `H:\git-remotes\matter-js-demo.git`), pushed daily at 04:05 by the workspace task; check with `git-push-replicas.ps1 -Check -Repo "D:\GDrive\Dev\matter-js-demo"`. Never `--mirror` or `--force` to them; a `DIVERGED` replica is looked at, not overwritten. Verdicts since 2026-11-22: `NOT RUN` (exit 3) = no replica drive present, nothing was backed up; `PARTIAL` (exit 0) = one drive absent, its copy is stale; `ISSUES` = a repository reached no replica. Report the verdict as printed, never as "backed up".
8. **Our own gates never pass on nothing** (workspace rule 13): a check that could not measure fails with its own message. CI's Guards step treats grep's exit 2 ("could not scan") as a failure and requires the main chunk to exist before checking its budget (it passed with no chunk to measure until 2026-11-29). The project owns no scheduled task; adding one means answering the rule's catch-up question first (what it does when Windows starts it with every other missed task after boot: wait for the disk).

---

Word-embedding playground: Matter.js + a Canvas2D sketch (2D) and three.js (3D) physics where screen distance mirrors meaning. Workspace rules in `D:\GDrive\AGENTS.md` also apply (never delete files; Google Drive sync).

## Where things live

- `src/embeddings/` vector math, index, analogy solver, calibration, profanity policy
- `src/physics/` pure layout/physics models (orbital forces and target models, 3D simulation, molecules, metrics, PCA)
- `src/space/` three.js 3D view; `src/matterJsComp/` 2D Matter world (drawn by `Sketch.ts`, a Canvas2D stand-in for the p5 calls the game used), dashboard, menu glue
- `src/persistence/` IndexedDB (sync-ready records); `src/services/` use cases; `src/stores/` MobX
- `proj-mgmt/` epics and roadmap (source of truth for plans); `docs/research/` reports + reproducible experiments that drive plans
- `scripts/build-vocab.mjs` builds `public/vocab/`, which is **committed** (embedding takes ~5 min, longer than a host's build limit, e.g. SiteGround's 300 s). After changing its inputs (`data/vocab/**`, the dictionaries, the script), run `yarn vocab:build` and commit `public/vocab`; CI tests the committed files
- Monorepo (Yarn 1 workspaces; the web app stays at the root because files are never moved on Drive): `packages/shared` (`@lexical/shared`: zod DTOs, merge rules, keys, counters; TypeScript source, no build step) and `server/` (`@lexical/server`: Hono API, PGlite locally / Postgres in production). Define a contract once in `@lexical/shared`; `src/persistence/counters.ts` and `keys.ts` only re-export it

## Commands

- Type-check: `npx tsc --noEmit -p .` · Unit tests: `yarn test:unit` · Build: `yarn build`
- End-to-end: `yarn test:e2e` (Playwright, reuses the dev server on port 41940, runs serially; new specs use the `window.__lexical` handle for setup, including `focusedWords()`, and the real UI for the feature under test). CI mode, against the built bundle: `yarn build:e2e` then `CI=1 E2E_SERVER=preview yarn test:e2e` (ports 41942 and 41941 must be free). Playwright also starts the API (`yarn start:server`, in-memory PGlite, dev sign-in tokens) for the sync test; dev-token sign-in from the page is `window.__lexical.account.devSignIn(subject)`
- CI: `.github/workflows/ci.yml` (verify: frozen install with scripts ignored, cached vocabulary, typecheck, unit tests with `REQUIRE_VOCAB=1`, production and e2e builds, guards; e2e: Playwright against the e2e bundle). The dev handle exists only in dev and `--mode e2e`; the guard fails the build if `__lexical` reaches `dist/`
- Sentry initializes only when a build sets `VITE_SENTRY_DSN` (dev and e2e never report)
- Research experiments (kept out of the unit suite): `yarn research:cross-dim` runs all of them; run one with `npx vitest run --config docs/research/experiments/vitest.research.config.ts <name>`
- Rebuild vocabulary: `yarn vocab:build`
- Local sign-in without Google: the local API has dev sign-in on by default (only without `DATABASE_URL` and not in production); dev builds show **test personas** in the account panel, or run `window.__lexical.account.devSignIn("name")`. Each account/persona has its own local database (`lexical-fountain@<uid>`); switching reloads.
- API server: `yarn dev:server` (watch mode) or `yarn start:server` (port 41941 on `127.0.0.1`; Vite proxies `/api`, `vite preview` too; config in `server/.env.local`, see `server/.env.example`). Server typecheck: `npx tsc --noEmit -p server`. Shared and server tests run in `yarn test:unit` (PGlite in memory)
- Scripts: `yarn dev` = Vite dev server; `yarn start` = the **production** server (`server/src/main.ts` serves `dist/` plus `/api` on `PORT`, what any Node host runs); `yarn build` = `vite build` only (type-checking is CI's job; the native `tsc` crashed in SiteGround's sandbox).
- Deployment: **no host right now** (owner, 2026-10-09: no longer deploying to SiteGround, used 2026-10-05 → 09; the next host is undecided). Pushes to `main` deploy nowhere once SiteGround's auto-deploy is paused (human-todo 12); the Cloudflare job stays gated off. Don't assume a host: ask. Check a production build locally with `yarn build && NODE_ENV=production HOST=127.0.0.1 PORT=41943 yarn start` (production binds every interface unless `HOST` is set).
- Dev server: run the workspace preflight first (`powershell -ExecutionPolicy Bypass -File D:\GDrive\proj-mgmt\inventory\scripts\preflight-resources.ps1 -Port 41940`; non-zero = wait), then `npx vite --open false` (41940, loopback, from `vite.config.ts`). For the owner's phone play-test add `--host 0.0.0.0` (they often follow from the Claude mobile app) and share the network URL (`http://<LAN IPv4 from ipconfig>:41940/`), never `localhost`; run `yarn start:server` alongside only when sign-in is needed. Humans browse `http://localhost:41940` (Firebase authorizes `localhost`, not `127.0.0.1`); scripts and tests use `127.0.0.1` (Windows may resolve `localhost` to `::1` first). Stop the servers you started when the session's work is done (workspace rule: own what you start).
- Dev handle in the browser console: `window.__lexical` (`wordBoxes()`, `layoutFidelity()`, `semanticEngine`, `stores`, `deps`)

## Working agreements

- Branches: work on `feature/*`, PR into `develop` (the owner tests locally), PR `develop` into `main`; a push to `main` deploys to production (CI job `deploy-production`, enabled by the `DEPLOY_ENABLED` repository variable). Never commit straight to `main` or `develop` once the rulesets are on.
- Accounts, secrets, and env variable names: `docs/setup/accounts-and-deploy.md` (human steps), `.env.example`, `server/.env.example`.
- Owner actions (accounts, `.env.local` values, console settings, reviews, decisions) go in `proj-mgmt/human-todo/` as numbered items with steps, what they unblock, and a "done when"; detailed account steps stay in `docs/setup/accounts-and-deploy.md` (single source) and the items link to it.
- Early stage (owner, 2026-09-27): the agent may merge its own feature branches into `develop` and `main` (fast-forward when possible) after tests pass; once the rulesets are on, merges go through PRs.

- Work in small, testable milestones; each ends with tests plus a measured number from the running app, recorded in the epic.
- Complex features start with research in `docs/research/` (question, experiments, findings, decision), then a proj-mgmt plan, then an MVP. Measure before claiming; a metric that disagrees with a screenshot means the metric is incomplete.
- Ideas the user raises mid-task go into proj-mgmt as `(roadmap)` items immediately, even when not built now.
- Profanity: local dev is unfiltered by default (`VITE_PROFANITY_FILTER=on` previews); production always filters.

## Lessons learned (environment and harness)

- The repo is on Google Drive: folder locks make git fail mid-operation ("Permission denied"). Retry `git add` on lock errors. Never split or verify commits with `git stash --include-untracked`, `git restore --source=<commit> -- .`, or `git checkout -- .`; a partial tree as `--source` deletes every tracked file it lacks. Stage files explicitly; verify a commit by `git archive <sha>` into a scratch folder outside Drive with `node_modules` junctions for the root **and each workspace** (`server/node_modules`: it holds Node 22 types, while the root has Node 18 types).
- Files written with LF show as modified after git rewrites them with CRLF (`core.autocrlf=true`); `git diff` empty means line endings only.
- An occluded browser window throttles `requestAnimationFrame` to ~1 fps and silently freezes physics: bring the page to front (Playwright `page.bringToFront()`) and reject measurements below 50 fps.
- Vite reloads the page the first time a lazily imported dependency is optimized; list every lazily imported dependency in `optimizeDeps.include` (three.js, zod/mini, firebase/app, firebase/auth). An unlisted one made the sync e2e test take 1.8 min and flake. The first test run after a `vite.config.ts` change can still hit one reload: rerun before investigating.
- Lazy-loading something an event handler needs: never drop the events that arrive while it loads. Physics events like `collisionStart` fire once per contact (resting letters never collide again), so start the load when the mode opens and replay queued events (the lazy dictionary silently broke letter merging, Epic 4 · Task 4.5.8). Every lazy split needs an e2e test of the feature's result, not only of the chunk loading.
- Measure the bundle before shrinking it: build with `--sourcemap hidden` into the scratchpad and attribute bytes per package via the source map. The guess (zod) was 94 KB; the real weight was p5 at 1,040 KB.
- Stopping a background task (TaskStop) kills only its shell: the Node child keeps running. A stopped `npx vite` keeps holding its port, and a stopped experiment kept computing and would have overwritten the results file. After every stop, list this repo's node processes (`Get-CimInstance Win32_Process` with a command line matching `matter-js-demo`) and stop the leftovers by PID.
- q8 ONNX models quantize activations per batch: embed vocabulary words one at a time so build-time vectors match the browser's single-word encodes.
- Matter.js clears forces after every step: apply custom forces in `Events.on(engine, "beforeUpdate")`, not in the sketch's draw loop; start the engine with `Runner.run` and stop it with `Runner.stop` on teardown.
- In 384-d embedding space unrelated words are all ~sqrt(2) apart: raw distances make layouts a sphere. Use board-relative targets (see `docs/research/embedding-shape.md`).
- Keep Playwright at one worker: parallel pages (three.js, 8 MB vocabulary, per-frame physics) time out on navigation against the dev server.
- Game out scoring rules before building them: simulate populations (known-good plays, typical plays, exploit strategies, nonsense) and check that no strategy beats real play (see `docs/research/analogy-scoring.md`).
- Test excludes live in `vite.config.ts` (`test.exclude`), never as CLI globs in package.json scripts: on Linux CI, `sh` expanded an unquoted `--exclude **/*.spec.ts` into file names and Vitest ran a Playwright spec (the first CI run failed that way; it passed on Windows).
- Browser checks in 3D: labels move while the camera eases, so read `wordBoxes()` right before each click, hover first (`mouse.move`, short wait), then `mouse.down`/`up`; confirm with `stores.menuStore.selectedWordTexts` instead of assuming the click landed.
- Editing source during a browser check can make Vite fully reload the page (fresh random board, profile dimension restored): re-check the board state (`wordTexts()`) before measuring after any edit.
- 3D camera scale: with `setViewOffset` at full frame size, one world unit is one pixel at `pixelMatchedDistance(fullHeight, FOV)`; use the full height, not the area below the dashboard.
- Patch scripts: create them with the Write tool (never a shell heredoc or `python -` stdin: quotes, `\r\n`, and `\s` escapes get mangled, which broke a regex, an apostrophe, and a whole script in one session); prefer the Edit tool for small edits. Use `.claude/tools/patchlib.py` (`edit`, `append`): the repo mixes LF and CRLF files, and Windows Python defaults to cp1252, so every read and write must be UTF-8 with the file's own line endings (a default-encoding patch once wrote `·` as an invalid byte; check with `iconv -f utf-8 -t utf-8 <file>`).
- `yarn build` can fail once right after "built" when Google Drive holds a lock on `dist/`; rerun before investigating.
- Yarn 1 workspaces on this machine: `yarn workspace <pkg> add …` fails silently (prints only its usage help). Edit the workspace's `package.json` and run `yarn install --ignore-scripts` instead. Run workspace binaries through root scripts (`yarn dev:server`): `npx tsx` inside `server/` resolves a broken path through the workspace symlink.
- Regression reports ("feature X is lost"): reproduce on a fresh page first, then diff the feature's code against the last known-good commit (`git diff <old> HEAD -- <files>`) to separate the regression from original behaviour before changing anything (letters mode: only the lazy dictionary had changed; the hard-impact rule was original).
- Every user-facing mode keeps an e2e test of its outcome through the real UI (letters merge into a word, Discovery spawns an answer, Guess grades four picks, words carry across modes). Performance and refactor work must keep them green; the letters game broke because its only tests took screenshots.
- Tests about relation categories derive their sets from `CATEGORY_DIFFICULTY`, never from a hard-coded list of names: when the bank gained everyday relations (Feature 2.17), a novice was correctly dealt "antonym", and a test listing the old easy categories failed only when the random pick landed there (a latent flake that one green run hid).
- When a count or limit rule changes (3 picks → 4), grep the stores and UI for the old literal: `MenuStore.toggleWordSelection` silently capped selections at 3, and only the real-click e2e test found it.
- Boards carry across mode switches (Feature 2.14): an e2e test must record the board it starts from instead of assuming a fresh one (switching Discovery → Guess brings 20 words along).
- Phone layout: the owner play-tests on a phone, so check a 375 px viewport (`tests/gameplay.spec.ts`: no horizontal scroll, mode buttons not covered via `elementFromPoint`). `toBeVisible` passes for covered elements; only a hit test proves a button can be tapped.
- CI failures: the Playwright `github` reporter turns failures into check-run annotations; read them through the public API (`/check-runs/<id>/annotations`) when `gh` is not signed in.
- 2D e2e clicks: the dashboard covers part of the canvas and swallows clicks. Choose targets whose `document.elementFromPoint` is the `CANVAS`, and confirm each click through the store instead of assuming it landed.
- This machine runs low on memory: Claude Code can stop idle background servers, a production build took 10 minutes, and cold `page.goto` on the dev server sometimes exceeds 30 s. Stop scratch servers (`vite preview`) after use and rerun a `page.goto` timeout once before investigating.
- The local API's PGlite store (OS temp dir) can be corrupted by a killed process: sync then fails with Postgres `58P01` ("could not open file") in the server log. Run the dev API with `PGLITE_DATA_DIR=memory://` (as Playwright does); when an e2e sync test fails, check whether a reused API on port 41941 (an earlier run, possibly with a corrupted store) is the cause.
- Chain `git add`, `git commit`, and `git push` with `&&` in **one** command line. A push on the next line ran after `git add` failed on a Drive lock and moved `main` (which deploys) to the previous commit.
- Matter.js: freeze (`setStatic(true)`) only the one body being dragged, never an already static one: `setStatic(true)` saves the current mass as the "original", so a second freeze restores infinite mass on release, and gravity then makes Infinity × 0 = NaN, which the semantic forces spread to every word (drawn at the top-left). The world heals non-finite bodies as a safety net (Epic 4 · Task 4.5.13).
- Touch on the 2D canvas (`Sketch.ts` keeps p5 1.x's rules): a touchstart never calls `mousePressed`; implement `touchStarted/touchMoved/touchEnded` and return `false` on the canvas (cancels the browser's emulated mouse events, which would press twice, and its pan/zoom). Give fingers a hit margin, and keep dragged bodies inside the board (out-of-bounds boxes are deleted).
- Phone e2e: `test.use` a device profile without `defaultBrowserType` inside a describe (`const { defaultBrowserType: _, ...pixel7 } = devices['Pixel 7']`); drive finger drags with CDP `Input.dispatchTouchEvent`, and find reproductions with a random-drag stress probe that checks every body for non-finite values.
- `expect.poll` does not retry a callback that throws: test helpers that read the board must return a value (e.g. `[]`) while worlds swap, not throw.
- 3D tests: the camera director keeps re-framing (and re-orienting) the board until the player navigates, so measure rotation as `controls.getAzimuthalAngle()` with `director.autoFrame = false`, not camera positions.
- Research experiments with a size knob (`CONNECT_PUZZLES`, `ANALOGY_QUESTIONS`, `GUESS_BOARDS`) write their committed results file only on a full run; pilots write to the OS temp folder, and a run filtered to one variant (`CONNECT_RULES=base`) writes its own file. A pilot once overwrote the 100-puzzle results (restored with `git show HEAD:<file> > <file>`). Vitest hides experiments' `console.log`: read the results file instead.
- Research measures include the trivial baseline: for analogies, "the word nearest c" already scores 43% on the Google set (Linzen 2016), so report accuracy on the questions it gets wrong too. When data is added because of failures in a test set, report the new score on that set as "by construction" and keep the benchmark itself frozen.
- An e2e example meant to be "unknown" (a relation the bank doesn't know) must be checked against the bank when it changes: apple → red and pen → write each joined the bank and broke the "model's guess" test.
- Never leave dependency junctions inside a scratch copy (a `git archive` build of an old commit): a recursive cleanup of the scratch folder would follow them and delete the real dependencies on `C:`. Unlink with `cmd /c rmdir` right after use.
- Live play-tests come as phone screenshots: reproduce on an emulated phone (Pixel 7) and measure the thing in the screenshot (coverage, overflow, NaN bodies) before and after the fix.
- A stale `.git/index.lock` (empty, old, no `git.exe` running; left by a killed process) blocks every git command. Move it to the scratchpad instead of deleting it (never-delete rule), after confirming no git process is running.
- Browser probes outside the test suite: put a Playwright script in the scratchpad and import `file:///D:/GDrive/Dev/matter-js-demo/node_modules/playwright/index.mjs`; drive the app through `window.__lexical` and measure the user's scenario (fresh page, their kind of drop) before tuning a constant.
- `Matter.Body.scale` recomputes mass and inertia even on a static body: after scaling, restore a dragged (static) body's mass and hint mode's infinite inertia (`ShapesFactory.applyZoom`), or words tilt and a held word can be pushed.
- The 2D world has no p5 (Task 4.5.7): `src/matterJsComp/Sketch.ts` implements only the calls the game used, with p5's names and semantics. Add a drawing call there (and keep it small) instead of bringing a canvas library back.
- Shared machine (workspace harness, 2026-10-10: `D:` was measured 94–99.9% busy with 6 watchers): builds, the e2e suite, `yarn install`, `yarn vocab:build`, and bundle measurements are heavy `D:` jobs. Run the preflight first and wait while it reports a breach of `D:` active time, response, watchers, RAM, CPU, or the port (its "Real-time AV engines" row is a standing machine setting on the owner's queue and keeps the exit code at 1 on its own, so read the rows instead of the exit code); run one heavy job at a time; build measurement bundles into the scratchpad on `C:` (`--outDir`); serve them on 41944–41945 and stop the preview servers right after. Keep at most the dev server and the API running.
- When other projects hold the `D:` watcher ceiling, test without a watcher: `yarn build:e2e` (~10 s) then `CI=1 E2E_SERVER=preview npx playwright test` (preview on 41942, API on 41941; the full suite took 1.5 min on 2026-10-11). Playwright stops both servers afterwards.
- Play-tests while `D:` is at the watcher ceiling (owner-approved 2026-10-11, recorded in the port registry): `yarn build:e2e`, then `npx vite preview --outDir dist-e2e --host 0.0.0.0` (41942, no watcher) plus `PGLITE_DATA_DIR=memory:// yarn start:server` (41941, loopback, persona sign-in); share `http://<LAN IPv4>:41942/`. No hot reload: rebuild after each change (the preview serves the new files on reload).
- Vite opens the browser at the address it binds (`127.0.0.1`), where Firebase sign-in fails (only `localhost` is authorized): keep `server.open` an absolute `http://localhost:41940/` URL in `vite.config.ts` (Vite resolves it with `new URL(open, base)`).
- Dependencies live on `C:` in **`C:\dev-store\matter-js-demo\`** (owner, 2026-10-18 at `C:\dev-deps`, renamed to `C:\dev-store` 2026-10-31; workspace message `comms/matter-js-demo/2026-10-31-01`). `node_modules`, `server/node_modules`, and `packages/shared/node_modules` are junctions into it, and it **mirrors the repo layout** (`...\node_modules`, `...\server\node_modules`, `...\packages\shared\node_modules`; inside it, Yarn's `node_modules\@lexical\{shared,server}` links point back into the repo, as workspaces need).
  - **Why the layout matters:** Node resolves packages from their real path, walking up through folders named `node_modules`, so a target named anything else breaks resolution (TypeScript 7 couldn't find its platform package). Yarn's `.bin` shims are relative paths inside the store, so moving or renaming the **whole** store keeps them working: the 2026-10-31 rename needed no reinstall (unit tests, build, and dev server all passed). Only a store whose internal layout changed needs `yarn install --frozen-lockfile --ignore-scripts --force`.
  - **A fresh install** (only when the owner agrees) must land in the store, never in a real `node_modules` under `D:\GDrive`: keep the junctions in place and install through them.
  - **Repointing a junction** (from PowerShell, never Git Bash, which rewrites `cmd /c`): check `(Get-Item -Force $j).LinkType -eq 'Junction'`, then `cmd /c rmdir "$j"` (the link only, never `/s`), then `New-Item -ItemType Junction -Path $j -Target $t`. Prove nothing was lost with a file count of the store before and after that skips reparse points. On 2026-10-31: 57,336 files, 6,925 folders, 1,023,538,155 bytes, 2 links, identical before and after.
  - **Pitfalls:** never `Remove-Item -Recurse` on a link. If `node_modules` is missing, `npx tsc` silently downloads an unrelated `tsc` package from npm, so check `node_modules` first (`npx tsc --version` must print the project's 7.x).
  - **Vite** serves files from the store through `/@fs/C:/dev-store/...` without a `server.fs.allow` change.
- Old build and test output from before the Drive rule sits in the tree, git-ignored, about 200 files: `dist`, `dist-e2e`, `.vite`, `test-results`, `.playwright-mcp`, `.claude/tools/__pycache__`, `.wrangler/tmp`. Never add to it: build with `--outDir` on `C:`, and run Playwright with `--output` on `C:`. Moving the existing files out is the owner's call (asked in comms 2026-10-31-02).
- Slow-phone checks: measure at 4× CPU throttle (CDP `Emulation.setCPUThrottlingRate`) and report what the player feels: the longest gap between `requestAnimationFrame` callbacks during the action, plus long tasks that **overlap** the action's window. A click dispatched from `page.evaluate` runs inside the task that started the clock, so filtering long tasks by "started after t0" reports 0 even for a 1 s freeze (the first Task 2.10.6 probe did). Compare against the previous commit built from `git archive` into the scratchpad and served on 41944/41945.
- Headless Chromium renders WebGL and canvas in software (SwiftShader) unless launched with `--enable-gpu --use-angle=d3d11 --ignore-gpu-blocklist`. In software mode, GPU work shows up as native "(program)" CPU time and halves the frame rate, which misattributed the 3D switch cost on 2026-11-01. Measure both ways (`GPU=1` on the slow-phone probe) and say which. Probe scripts close their browser in `finally`: an uncaught timeout left a headless browser running.
- The 3D view shares one WebGL renderer across worlds (`src/space/sharedRenderer.ts`): never `dispose()` it in a world's teardown (`releaseRenderer` detaches its canvas), and keep the warm-up scene alive, because three.js frees a compiled program once no material uses it. When timing a world switch, end the window after the new world has drawn (two animation frames), not when its words exist: building the board in one go moved the freeze past a "words exist" check.
- Web Workers: create them with `new Worker(new URL("../workers/x.worker.ts", import.meta.url), { type: "module" })` (Vite bundles each as its own asset); keep the logic in a pure module with a message handler that unit tests call directly; type the worker's `self` by hand (the DOM and WebWorker libs clash in one tsconfig). Always keep an in-thread fallback.
- While Google Drive for desktop is syncing (the workspace asks for no builds in the tree), build and serve the e2e bundle on `C:`:
  1. `npx vite build --mode e2e --outDir <scratchpad>/dist-e2e --emptyOutDir`;
  2. start `npx vite preview --outDir <same>` (41942) and `PORT=41941 PGLITE_DATA_DIR=memory:// DEV_AUTH_SECRET=<any 30+ chars> yarn start:server` yourself;
  3. run `E2E_SERVER=preview npx playwright test --output <scratchpad>/e2e-results` **without** `CI=1`, so Playwright reuses those servers;
  4. stop both servers by PID afterwards (they count as watchers on `D:`).

  This was done on 2026-10-31: 39/39 in 2 min.
- Before writing a file with the Write tool, check whether it already exists (`git ls-files`, `ls`): Write replaces it whole. A tracked `.env.example` was overwritten once and had to be merged back from git.
