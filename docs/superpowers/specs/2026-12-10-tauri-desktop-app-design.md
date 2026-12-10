# 2ndt: desktop app (Tauri) design

## Intent
Turn the single-file `study-tracker.html` (a 2nd-term Physics/Chemistry/Maths chapter tracker) into a
desktop app called **2ndt**. The user runs it on their Arch Linux machine; friends download and install
it on Windows from the GitHub Releases page.

## Goals
- A native app window for the tracker on Linux and Windows.
- Readable code: the HTML's terse names (`S`, `C`, `U`, `$`, `chs`, `stat`, ...) become descriptive names
  with plain-English comments. Behaviour and look do not change.
- GitHub Actions builds the installers on each `v*` tag push and attaches them to a draft GitHub Release.
- A README that tells friends how to install, including the Windows SmartScreen step.

## Non-goals
- Syncing between devices or users (each install keeps its own data).
- Code signing, auto-updater, macOS.
- New tracker features or a visual redesign.

## Anti-goals
- ~100 MB downloads (the reason Electron was ruled out).
- A JS framework or bundler for one HTML file.
- The name "studytracker" anywhere in names, IDs or paths.

## Approaches considered
- **Tauri v2 (chosen):** uses the system webview. ~5–10 MB installers, official `tauri-action` for CI.
- Electron: bundles Chromium. ~100 MB, too heavy.
- PWA on GitHub Pages: no installer, and the user wants a standalone program.

## Decided
- **Project folder:** `/home/fawn/Documents/projects/2ndt` is the repo root. Claude has full control of it.
- **Original file:** `study-tracker.html` moves out of the project to `/home/fawn/Documents/study-tracker.html`
  and is kept there as the untouched original. The cleaned-up version lives at `src/index.html`.
- **Names:** repo `Fan-07/2ndt` (public), npm package `2ndt`, Tauri `productName` "2ndt",
  identifier `io.github.fan-07.2ndt` (it must never change, because saved data is stored under it).
  The window title stays "2nd Term Study Tracker".
- **Layout:** `src/index.html`, `src-tauri/` (Rust shell from the Tauri CLI), `package.json` with
  `@tauri-apps/cli` as a dev dependency. No bundler: `frontendDist` is `../src`.
- **Rust where it can be (user request):** Rust owns the data. That covers the syllabus types, the default
  syllabus, and loading and saving progress as `progress.json` in the app's data folder (written atomically,
  and a corrupt file is backed up rather than overwritten). It's exposed as the Tauri commands `load_progress`,
  `save_progress` and `default_progress`, with `cargo test` unit tests. The UI stays HTML/JS, because a Rust UI
  framework would mean rewriting the page, and the spec says it must not change. When the page is opened in
  a plain browser (no Tauri), it falls back to `localStorage` under the key `2ndt-progress-v1`.
- **Icons:** a generated placeholder source PNG run through `tauri icon`.
- **CI:** `.github/workflows/release.yml` runs `tauri-apps/tauri-action` on `ubuntu-22.04` and
  `windows-latest` when a `v*` tag is pushed. It makes a draft Release with the Windows `.exe`/`.msi` and the
  Linux `.AppImage`/`.deb`/`.rpm`. The user publishes the draft. Claude creates the repo, pushes and tags `v1.0.0`.
- **Local:** `npm run tauri build` on Arch (webkit2gtk-4.1 and base-devel are already installed).

## Left to the builder
Exact Tauri config values beyond the above, CI caching, and the README wording.
