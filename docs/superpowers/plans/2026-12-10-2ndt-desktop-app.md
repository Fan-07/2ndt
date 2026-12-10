# 2ndt Desktop App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wrap the study tracker page as the Tauri v2 desktop app "2ndt", with Linux and Windows installers built by GitHub Actions.

**Architecture:** One static `src/index.html` (the tracker, rewritten with readable names) served by a minimal Tauri v2 Rust shell in `src-tauri/`. There's no bundler. `tauri-action` builds the installers on a tag push.

**Tech Stack:** Tauri v2, Rust (system cargo 1.100), Node/npm (`@tauri-apps/cli`), GitHub Actions (`tauri-apps/tauri-action@v0`), `gh` CLI.

**Spec:** `docs/superpowers/specs/2026-12-10-tauri-desktop-app-design.md`

## Global Constraints

- Never use "studytracker" (or "study-tracker") in names, IDs, paths or the storage key.
- Identifier: `io.github.fan-07.2ndt`. productName: `2ndt`. npm name: `2ndt`. Window title: `2nd Term Study Tracker`.
- localStorage key: `2ndt-progress-v1`.
- The tracker's look and behaviour stay as they are. Only names, comments and the storage key change.
- The project root is `/home/fawn/Documents/projects/2ndt`. The original HTML moves to `/home/fawn/Documents/study-tracker.html`, untouched.
- Releases are created as **drafts**. The user publishes them.

## Review Focus

1. Progress survives closing and reopening the app (localStorage persists in the webview). Check this by relaunching in Task 2.
2. Notes and chapter names containing `<`, `&` or quotes show up as text, not markup. The escape helper must be kept in the rename.
3. Clearing a chapter or unit name in edit mode keeps the old name.
4. Reset asks for confirmation and then restores the default syllabus.
5. The Windows job produces an `.exe` and `.msi`. Check this from the CI artifacts in Task 4.

---

### Task 1: Project setup and readable tracker page

**Files:**
- Move: `study-tracker.html` → `/home/fawn/Documents/study-tracker.html` (the original, kept as is)
- Create: `src/index.html` (readable rewrite), `.gitignore`

- [ ] **Step 1:** `git init -b main`. Add a `.gitignore` with `node_modules/`, `src-tauri/target/`, `src-tauri/gen/`.
- [ ] **Step 2:** Copy the original to `src/index.html`, then `mv study-tracker.html /home/fawn/Documents/study-tracker.html`.
- [ ] **Step 3:** In `src/index.html`, rename the identifiers to descriptive ones and add short comments for each section (state, rendering, events, modal). Use these names: `S`→`subjects`, `C`→`makeChapter`, `U`→`makeUnit`, `$`→`byId`, `chs`→`chaptersOf`, `stat`→`progressOf`, `esc`→`escapeHtml`, `KEY`→`STORAGE_KEY` (value `2ndt-progress-v1`), `uid`→`newId`, `tab`→`activeSubject`, `flt`→`activeFilter`, `edit`→`editMode`, `open`→`openNotes`, `find`→`findById`, `ask`→`confirmAction`, `match`→`matchesFilter`, `chHTML`→`chapterHtml`, `L`→`listEl`. Also give the `{d,t,p}` progress fields readable names, and give `n`, `q` and the other local names clear ones. Drop the dead code (the empty `if` in render, and the empty `forEach` in renderCounts). Leave the CSS class names and the markup as they are.
- [ ] **Step 4: Verify:** extract the script and syntax-check it: `sed -n '/<script>/,/<\/script>/p' src/index.html | sed '1d;$d' > /tmp/claude-1000/s/613421555234/scratchpad/app.js && node --check …/app.js` → no output. `grep -ri studytracker src/` → nothing. `grep -c 'escapeHtml(' src/index.html` → at least as many calls as the original had `esc(` calls.
- [ ] **Step 5:** Commit: `feat: readable tracker page in src/`.

### Task 2: Tauri shell and local Linux build

**Files:**
- Create: `package.json`, `src-tauri/**` (via `tauri init`), `src-tauri/icons/*`, `app-icon.png` (placeholder source)

**Interfaces:** Consumes `src/index.html` from Task 1. Produces `npm run tauri build`, which Task 4's CI uses.

- [ ] **Step 1:** `package.json`: `"name":"2ndt"`, `"version":"1.0.0"`, `"private":true`, script `"tauri":"tauri"`. Then `npm i -D @tauri-apps/cli@^2`.
- [ ] **Step 2:** `npx tauri init --ci --app-name 2ndt --window-title "2nd Term Study Tracker" --frontend-dist ../src --dev-url ../src` (adjust the flags to what the CLI actually accepts). In `src-tauri/tauri.conf.json`, set `identifier` to `io.github.fan-07.2ndt`, `productName` to `2ndt`, `version` to `1.0.0`, the window to 1000×800 and resizable, and `bundle.targets` to `"all"`. Set the Cargo package `name` to `twondt` (Rust crate names can't start with a digit) and `description` to "2nd term chapter progress tracker".
- [ ] **Step 3:** Generate a 1024×1024 placeholder `app-icon.png` (a rounded square with the text "2nd"; use any available tool such as ImageMagick or Python PIL), then run `npx tauri icon app-icon.png`.
- [ ] **Step 4: Verify the build:** `npm run tauri build -- --bundles deb` → exits 0, and `src-tauri/target/release/twondt` (or `2ndt`) exists.
- [ ] **Step 5: Verify that it runs and persists:** launch the binary, tick a chapter, close it, relaunch, and confirm the tick is still there. (Without a display tool, at least confirm the window process starts and stays up for 5 s.) Also check Review Focus 2–4 in the running app.
- [ ] **Step 6:** Commit: `feat: Tauri v2 shell for 2ndt`.

### Task 2b: Rust data layer (user asked for Rust where possible)

**Files:**
- Create: `src-tauri/src/progress.rs`
- Modify: `src-tauri/src/lib.rs`, `src/index.html` (load/save calls), `src-tauri/tauri.conf.json` (`app.withGlobalTauri: true`)

**Interfaces:**
- Rust types (serde, field names match the JS objects): `Subject{id,name,units:Vec<Unit>}`, `Unit{id,name,chapters:Vec<Chapter>}`, `Chapter{id,name,done:bool,note:String,status:u8}`.
- `pub fn default_syllabus() -> Vec<Subject>`: the same subjects, units and chapters as the original `defaults()`. Subject ids stay `phy`/`chem`/`math`, because the colours depend on them.
- `pub fn load(path:&Path) -> Vec<Subject>`: a missing file gives the defaults. An unreadable or empty file gives the defaults, and the bad file is renamed to `progress.json.bad`.
- `pub fn save(path:&Path, subjects:&[Subject]) -> io::Result<()>`: write `progress.json.tmp`, then rename it over the original. Create the parent directory first.
- Tauri commands (sync, so they run in order): `load_progress() -> Vec<Subject>`, `save_progress(subjects: Vec<Subject>) -> Result<(), String>`, `default_progress() -> Vec<Subject>`. The path is `app_data_dir()/progress.json`.
- JS: `window.__TAURI__?.core.invoke`. If it's missing, fall back to localStorage `2ndt-progress-v1`.

- [ ] **Step 1: Failing tests** in `progress.rs`: `defaults_have_three_subjects_and_41_chapters` (ids `phy`,`chem`,`math`), `missing_file_gives_defaults`, `save_then_load_round_trips` (a note with `<b>&"` survives), `corrupt_file_gives_defaults_and_is_kept_as_bad`, `ids_are_unique`. Use a temp directory under `std::env::temp_dir()`.
- [ ] **Step 2:** `cargo test --manifest-path src-tauri/Cargo.toml` → FAIL (not defined).
- [ ] **Step 3:** Implement `progress.rs`, the commands, and the JS calls (startup awaits load, every save calls save_progress, reset calls default_progress).
- [ ] **Step 4:** `cargo test …` → PASS. Rebuild, then rerun the Task 2 Step 5 persistence check and confirm `~/.local/share/io.github.fan-07.2ndt/progress.json` exists.
- [ ] **Step 5:** Commit: `feat: Rust owns syllabus defaults and progress file`.

### Task 3: Release workflow and README

**Files:**
- Create: `.github/workflows/release.yml`, `README.md`

- [ ] **Step 1:** The workflow triggers on `push: tags: ['v*']` and on `workflow_dispatch`. Matrix: `ubuntu-22.04` and `windows-latest`. On Ubuntu, apt-install `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`. Steps: `actions/setup-node@v4` (lts, npm cache), `dtolnay/rust-toolchain@stable`, `swatinem/rust-cache@v2` (workspaces `src-tauri`), `npm ci`, then `tauri-apps/tauri-action@v0` with `tagName: ${{ github.ref_name }}`, `releaseName: '2ndt ${{ github.ref_name }}'`, `releaseDraft: true`. Grant `permissions: contents: write`.
- [ ] **Step 2:** README: one line on what 2ndt is, then download steps for Windows (Releases → `.exe`, the SmartScreen "More info → Run anyway" step) and Linux (AppImage `chmod +x`, or `.deb`), a note that progress is saved on each computer separately, build-from-source commands, and how to release (`git tag vX.Y.Z && git push --tags`, then publish the draft).
- [ ] **Step 3: Verify:** `python -c "import yaml,sys;yaml.safe_load(open('.github/workflows/release.yml'))"` → no error.
- [ ] **Step 4:** Commit: `ci: build Linux and Windows installers on tag`.

### Task 4: Publish the repo and run the first build

- [ ] **Step 1:** `gh repo create Fan-07/2ndt --public --source . --push --description "2nd term study tracker desktop app"`.
- [ ] **Step 2:** `git tag v1.0.0 && git push origin v1.0.0`.
- [ ] **Step 3: Verify:** `gh run watch` → both jobs succeed. `gh release view v1.0.0 --json assets,isDraft` → `isDraft: true`, and the assets include `.exe`, `.msi`, `.AppImage`, `.deb`.
- [ ] **Step 4:** If a job fails, read the logs with `gh run view --log-failed`, fix, commit, then move the tag (`git tag -f v1.0.0 && git push -f origin v1.0.0`) and delete the stale draft first.
