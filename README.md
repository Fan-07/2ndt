# 2ndt

A desktop app for tracking 2nd term study progress in Physics, Chemistry and Mathematics.
Tick off chapters, mark what you're learning or revising, keep notes, and watch the progress bars fill up.

## Install

Go to the [Releases page](https://github.com/Fan-07/2ndt/releases/latest) and download the file for your computer.

### Windows

1. Download the file ending in **`_x64-setup.exe`**.
2. Open it. Windows may show **"Windows protected your PC"**, because the app isn't signed
   (signing costs money). Click **More info**, then **Run anyway**. You only need to do this once.
3. Follow the installer. 2ndt will be in your Start menu.

(The `.msi` file is another installer for the same app. Use either one.)

### Linux

- **Any distro:** download the `.AppImage`, make it runnable with `chmod +x 2ndt_*.AppImage`, then double-click it or run it from a terminal.
- **Debian / Ubuntu:** download the `.deb` and install it with `sudo apt install ./2ndt_*.deb`.
- **Fedora:** download the `.rpm` and install it with `sudo dnf install ./2ndt-*.rpm`.

## Your progress

Everything is saved automatically on your own computer. Nothing is uploaded, and each computer keeps its own progress.
The file is `progress.json` in:

- Windows: `%APPDATA%\io.github.fan-07.2ndt\`
- Linux: `~/.local/share/io.github.fan-07.2ndt/`

Copy that file to back up your progress or move it to another computer.

## Build it yourself

You need [Node.js](https://nodejs.org), [Rust](https://rustup.rs) and the
[Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your system.

```sh
npm install
npm run tauri dev      # run the app while developing
npm test               # page tests
cargo test --manifest-path src-tauri/Cargo.toml   # Rust tests
npm run tauri build    # make installers in src-tauri/target/release/bundle/
```

## How it's put together

- `src/index.html`: the whole tracker page (layout, styles and behaviour).
- `src-tauri/src/progress.rs`: the default syllabus, plus loading and saving `progress.json`.
- `src-tauri/src/lib.rs`: starts the app and connects the page to the Rust code.

## Releasing a new version

1. Bump `version` in `package.json`, `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml`.
2. Commit, then `git tag v1.2.3 && git push && git push --tags`.
3. GitHub Actions builds the installers into a **draft** release. Open it on the Releases page and click **Publish**.
