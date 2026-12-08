# Calicopy

A simple, elegant clipboard history manager, looked after by a calico cat.

English | [简体中文](README.zh-CN.md)

A lightweight, tray-first clipboard history manager for the desktop. easyPaste watches your clipboard, stores every text entry locally, and lets you paste any previous entry back into the app you were using with a single click.

<img src="assets/app.png" width="88" alt="easyPaste icon" align="right" />

## Features

- **Automatic capture** — every text copy is recorded as you work; consecutive duplicates are skipped.
- **Browsable history** — newest entries first, each with a relative timestamp.
- **One-click paste** — restores an entry to the clipboard and sends the paste shortcut (⌘V / Ctrl+V) to the previously focused app.
- **Pause and resume** — stop recording from Settings without losing existing history.
- **Delete entries** — remove a single history item at any time.
- **Tray-first workflow** — left-click the tray icon to open history; right-click for Settings, About, and Quit.
- **System appearance** — the UI follows the operating system's light/dark theme.
- **Local by default** — clipboard history and settings are stored on your machine. Only when you click an AI action (translate, polish, summarize) is that one entry's content sent to the model provider.
- **AI actions** — hover an entry to translate, polish, or summarize it. The result opens in a preview, and nothing is copied until you click Copy.
- **Cross-platform** — macOS, Windows, and Linux, with a frameless window and custom title bar on macOS.

## Tech stack

| Area                 | Choice                                                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell                | [Electron](https://www.electronjs.org/) 45                                                                                                         |
| UI                   | [React](https://react.dev/) 19, [Tailwind CSS](https://tailwindcss.com/) 4, [shadcn/ui](https://ui.shadcn.com/) on [Base UI](https://base-ui.com/) |
| Build                | [Electron Forge](https://www.electronforge.io/) 8 + [Vite](https://vite.dev/) 8                                                                    |
| Language             | TypeScript                                                                                                                                         |
| Clipboard watcher    | [`@crosscopy/clipboard`](https://www.npmjs.com/package/@crosscopy/clipboard)                                                                       |
| History storage      | [`node:sqlite`](https://nodejs.org/api/sqlite.html)                                                                                                |
| Settings storage     | [`electron-store`](https://github.com/sindresorhus/electron-store)                                                                                 |
| Keystroke simulation | [`robotjs`](https://github.com/octalmage/robotjs)                                                                                                  |
| Icons                | [Phosphor Icons](https://phosphoricons.com/)                                                                                                       |

## Requirements

- **Node.js 22.12+**
- **pnpm 9+**
- A native build toolchain for `robotjs`:
  - **macOS** — Xcode Command Line Tools (`xcode-select --install`)
  - **Windows** — Visual Studio Build Tools with the "Desktop development with C++" workload
  - **Linux** — X11 development headers and build tools (for example `libxtst`, `libpng`, `libx11`, `make`, `g++`)

## Getting started

```bash
git clone <repository-url>
cd easyPaste
pnpm install
pnpm start
```

`pnpm start` launches Electron Forge in development mode with the Vite dev server, HMR for the renderer, and hot restart for the main process.

### Native module note

`robotjs` is a native module and must be compiled during installation. pnpm blocks post-install scripts by default, so `robotjs` must be allowed to build in `pnpm-workspace.yaml`:

```yaml
allowBuilds:
  electron: true
  electron-winstaller: true
  robotjs: true
```

If `robotjs` fails to load after installing, make sure its `allowBuilds` entry is set to `true`, then reinstall:

```bash
pnpm install --force
```

## Scripts

| Command          | Description                                          |
| ---------------- | ---------------------------------------------------- |
| `pnpm start`     | Run the app in development mode.                     |
| `pnpm package`   | Package the app into an unpacked application.        |
| `pnpm make`      | Build platform distributables (installers/archives). |
| `pnpm release`   | Release the app with Electron Forge.                 |
| `pnpm lint`      | Run oxlint and check formatting with oxfmt.          |
| `pnpm lint:fix`  | Auto-fix lint issues and format source files.        |
| `pnpm typecheck` | Run the TypeScript compiler without emitting files.  |

## Permissions

On **macOS**, automatic paste sends a synthetic ⌘V keystroke, which requires Accessibility permission. The first paste attempt triggers the system prompt. If it is denied, enable easyPaste under **System Settings → Privacy & Security → Accessibility** and try again. Until then, pasting is aborted and an error toast is shown.

On **Windows** and **Linux**, Ctrl+V is simulated without extra permissions. On Linux, keystroke injection relies on X11; automatic paste may not work in a Wayland session.

## How it works

easyPaste follows Electron's standard three-process layout:

- **Main process** (`src/main`) creates the main and settings windows, the tray icon, and the application menu. It watches the clipboard with `@crosscopy/clipboard`, persists entries in SQLite, stores preferences with `electron-store`, and simulates the paste shortcut with `robotjs`.
- **Preload** (`src/preload/preload.ts`) exposes a typed `window.electronAPI` bridge through `contextBridge`. Node integration stays disabled in the renderer.
- **Renderer** (`src/renderer`) is a React app styled with Tailwind CSS and shadcn/ui components. Pages are selected by URL hash: `#home`, `#setting/general`, and `#setting/about`.

When you click paste, the main process:

1. Checks Accessibility permission on macOS.
2. Writes the selected entry back to the system clipboard.
3. Hides the app (macOS) or minimizes the window (Windows/Linux).
4. Waits 300 ms, then sends ⌘V / Ctrl+V to the previously focused app.

The clipboard watcher ignores the value it just wrote, so pasting an entry does not create a duplicate history item.

### Data storage

| Data              | Location                                   |
| ----------------- | ------------------------------------------ |
| Clipboard history | `<userData>/clipboard_history.db` (SQLite) |
| Settings          | `electron-store` JSON file in `<userData>` |

`<userData>` resolves to:

- **macOS** — `~/Library/Application Support/easyPaste`
- **Windows** — `%APPDATA%\easyPaste`
- **Linux** — `~/.config/easyPaste`

### Renderer API

The preload bridge exposes the following methods on `window.electronAPI`:

| Method                                | Purpose                                                                   |
| ------------------------------------- | ------------------------------------------------------------------------- |
| `clipboardAction(action, historyId?)` | Fetch history, start/stop monitoring, delete an entry, or paste an entry. |
| `onUpdateClipboard(callback)`         | Subscribe to history changes; returns an unsubscribe function.            |
| `settingAction(action, key, value?)`  | Read or write a persisted setting.                                        |
| `windowAction(action)`                | Minimize, maximize, or close the current window.                          |
| `changeWindowTitle(title)`            | Update the settings window title.                                         |
| `systemAction(action)`                | Query the current platform.                                               |

## Project structure

```text
easyPaste/
├─ assets/                  # App, tray, and menu icons
├─ src/
│  ├─ main/                 # Electron main process
│  │  ├─ ipc/               # IPC handler registration
│  │  ├─ utils/             # Clipboard, settings, window, and system handlers
│  │  ├─ windows/           # Main and settings BrowserWindows
│  │  ├─ main.ts            # App entry point
│  │  ├─ menu.ts            # Application menu + "Always on top"
│  │  └─ tray.ts            # Tray icon and context menu
│  ├─ preload/              # contextBridge API
│  ├─ renderer/             # React UI
│  │  ├─ components/        # Layout, navbar, shadcn/ui primitives
│  │  ├─ hooks/             # Shared React hooks
│  │  ├─ pages/             # home + settings (general/about)
│  │  ├─ app.tsx            # Renderer entry component
│  │  └─ index.css          # Tailwind imports and theme tokens
│  └─ types/                # Shared types, IPC channels, enums
├─ forge.config.mts         # Electron Forge: Vite plugin, makers, fuses
├─ components.json          # shadcn/ui configuration
└─ vite.*.config.mts        # Vite configs per process
```

## Building

```bash
pnpm make
```

Distributables are written to `out/make`:

- **Windows** — Squirrel installer
- **macOS** — ZIP archive
- **Linux** — `.deb` and `.rpm` packages

The current Forge configuration does not set up code signing or notarization, so macOS and Windows builds are unsigned. Users may need to bypass Gatekeeper or SmartScreen warnings when running a locally built installer.

## Limitations and roadmap

- Only **text** is captured; images and files are not recorded.
- There is no global hotkey or search yet — open the app from the tray and pick an entry.
- History grows without an automatic size limit or retention policy.
- The `theme` field exists in the settings type but the UI currently always follows the system appearance.

## License

MIT
