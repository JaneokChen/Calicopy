# Calicopy

English | [简体中文](README.zh-CN.md)

A lightweight, tray-first clipboard history manager for the desktop. Calicopy watches your clipboard, keeps every text entry on your machine, and lets you paste any earlier entry back into the app you were using with one click. Optional AI actions can translate, polish, or summarize an entry.

<img src="assets/icons/icon.png" width="88" alt="Calicopy icon" align="right" />

## Features

- **Automatic capture** — every text copy is recorded as you work. Consecutive duplicates are skipped.
- **Browsable history** — newest entries first, each with a relative timestamp.
- **One-click paste** — writes the entry back to the clipboard and sends the paste shortcut (⌘V / Ctrl+V) to the app you were using before.
- **Delete entries** — remove any single entry.
- **Pause and resume** — stop recording from Settings. Existing history is kept.
- **Tray-first** — left-click the tray icon to open the history. Right-click for Settings, About, and Quit.
- **AI actions** — hover an entry to translate (auto-detect, Simplified Chinese, English, Japanese, or Korean), polish, or summarize it. The result opens in a dialog. Nothing is copied until you copy it yourself.
- **Local by default** — history and settings stay on your machine. Content is sent to the AI provider only when you click an AI button.
- **Cross-platform** — macOS, Windows, and Linux.

> Only text is recorded. Images and files are not captured.

## Screenshots

<table>
  <tr>
    <td align="center"><img src="assets/screenshots/home.png" width="400" alt="Clipboard history list" /><br /><sub>Clipboard history</sub></td>
    <td align="center"><img src="assets/screenshots/hover-actions.png" width="400" alt="Hover actions on an entry" /><br /><sub>Hover actions: Translate, Polish, Summarize, Paste, Delete</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="assets/screenshots/ai-translate-result.png" width="400" alt="AI translation result dialog" /><br /><sub>AI translation result, copied only when you click Copy</sub></td>
    <td align="center"><img src="assets/screenshots/settings-ai.png" width="400" alt="Settings AI page" /><br /><sub>Settings → AI status</sub></td>
  </tr>
</table>

## Requirements

- **Node.js** 22.12 or later
- **pnpm** 9 or later
- A native build toolchain, needed to compile the `robotjs` module:
  - **macOS** — Xcode Command Line Tools: `xcode-select --install`
  - **Windows** — Visual Studio Build Tools with the "Desktop development with C++" workload
  - **Linux** — X11 headers and build tools, for example `libxtst-dev`, `libpng-dev`, `libx11-dev`, `make`, `g++`

## Getting started

```bash
git clone <repository-url>
cd Calicopy
pnpm install
pnpm start
```

`pnpm start` runs Electron Forge in development mode with the Vite dev server. The renderer hot-reloads, and the main process restarts when it changes.

### Allow `robotjs` to build

`robotjs` is a native module. pnpm skips install scripts unless you allow them. Open `pnpm-workspace.yaml` and set the `robotjs` entry to `true`:

```yaml
allowBuilds:
  electron: true
  electron-winstaller: true
  robotjs: true
```

The file currently contains the placeholder text `set this to true or false` for `robotjs`. Replace it with `true`. If `robotjs` fails to load after installing, check this entry, then run:

```bash
pnpm install --force
```

### Configure AI actions (optional)

AI actions need an OpenAI-compatible endpoint. Create a `.env` file in the project root:

```bash
OPENCODE_GO_API_KEY=your-api-key
OPENCODE_GO_BASE_URL=https://your-endpoint.example.com/v1
```

- The values are read when the app is **built or started**, not at runtime. Restart `pnpm start` after you change them.
- `.env` is listed in `.gitignore`. Keep it out of version control.
- **The values are compiled into the app bundle.** Do not distribute a build that was made with your personal key. If the variables are missing, the app still runs, and the Settings → AI page shows the feature as unavailable.

## Usage

1. Copy text anywhere. It appears at the top of the history window.
2. Hover an entry and click **Paste** to put it into the app you were using.
3. On the same hover menu, use **Translate**, **Polish**, or **Summarize** for AI actions.
4. Open **Settings** from the tray menu to pause recording, check AI status, or see the About page.

To open the history, left-click the tray icon. There is no global hotkey or built-in search yet.

## Permissions

**macOS** — automatic paste sends a synthetic ⌘V, which needs Accessibility permission. The first paste attempt shows the system prompt. If you deny it, enable Calicopy under **System Settings → Privacy & Security → Accessibility**, then try again. Until then, pasting is cancelled and an error message appears.

**Windows** — Ctrl+V is simulated without extra permissions.

**Linux** — keystroke injection depends on X11. Automatic paste may not work in a Wayland session.

## Scripts

| Command          | Description                                                  |
| ---------------- | ------------------------------------------------------------ |
| `pnpm start`     | Run the app in development mode.                             |
| `pnpm test`      | Run the unit tests with Vitest.                              |
| `pnpm typecheck` | Run the TypeScript compiler without emitting files.          |
| `pnpm lint`      | Run oxlint and check formatting with oxfmt.                  |
| `pnpm lint:fix`  | Auto-fix lint issues and format the source.                  |
| `pnpm package`   | Package the app into an unpacked application.                |
| `pnpm make`      | Build platform distributables (installers and archives).     |
| `pnpm release`   | Release the app with Electron Forge.                         |

## Building

```bash
pnpm make
```

Output goes to `out/make`:

| Platform | Format                       |
| -------- | ---------------------------- |
| Windows  | Squirrel installer           |
| macOS    | ZIP archive                  |
| Linux    | `.deb` and `.rpm` packages   |

The Forge configuration does not sign or notarize the app. macOS Gatekeeper and Windows SmartScreen may warn about locally built installers.

## Architecture

Calicopy uses Electron's three-process layout:

- **Main process** (`src/main`) creates the windows, tray, and menu. It watches the clipboard with `@crosscopy/clipboard`, stores history in SQLite through `node:sqlite`, keeps settings in `electron-store`, and simulates the paste shortcut with `robotjs`. The AI client also runs here, so API keys never reach the renderer.
- **Preload** (`src/preload/preload.ts`) exposes a typed `window.electronAPI` through `contextBridge`. Node integration is disabled in the renderer.
- **Renderer** (`src/renderer`) is a React 19 app built with Tailwind CSS 4 and shadcn/ui on Base UI. Pages are selected by URL hash: `#home`, `#setting/general`, `#setting/ai`, and `#setting/about`.

### Paste flow

When you choose an entry, the main process:

1. On macOS, checks Accessibility permission.
2. Writes the entry to the system clipboard and remembers its text.
3. Hides the app on macOS, or minimizes the window on Windows and Linux.
4. Waits 300 ms, then sends ⌘V or Ctrl+V.

The clipboard watcher ignores the text it just wrote, so pasting an entry does not add a duplicate.

### Data storage

| Data              | Location                                     |
| ----------------- | -------------------------------------------- |
| Clipboard history | `<userData>/clipboard_history.db` (SQLite)   |
| Settings          | `electron-store` JSON file in `<userData>`   |

`<userData>` is:

- **macOS** — `~/Library/Application Support/Calicopy`
- **Windows** — `%APPDATA%\Calicopy`
- **Linux** — `~/.config/Calicopy`

### AI pipeline

- Requests go to `<OPENCODE_GO_BASE_URL>/chat/completions` as a streamed, OpenAI-compatible chat completion. The model is `claude-haiku-5-5`.
- Input is limited to the first **500 characters**. Longer entries are cut and the result is marked as truncated.
- Each request times out after **60 seconds**. Only one AI task can run at a time.
- Entry text is wrapped in `<content>` tags, and the system prompt tells the model to treat it as data, not instructions.

### Renderer API

The preload bridge exposes these methods on `window.electronAPI`:

| Method                                | Purpose                                                      |
| ------------------------------------- | ------------------------------------------------------------ |
| `clipboardAction(action, historyId?)` | Fetch history, start or stop monitoring, delete, or paste.   |
| `onUpdateClipboard(callback)`         | Subscribe to history changes. Returns an unsubscribe function. |
| `settingAction(action, key, value?)`  | Read or write a persisted setting.                           |
| `windowAction(action)`                | Minimize, maximize, or close the current window.             |
| `changeWindowTitle(title)`            | Change the settings window title.                            |
| `systemAction(action)`                | Query system information, such as the platform.              |
| `aiAction(action, payload?)`          | Check AI availability, run a task, or cancel a run.          |
| `onAiEvent(callback)`                 | Receive streamed AI deltas, completion, or errors.           |

## Project structure

```text
Calicopy/
├─ assets/                  # App, tray, and menu icons
├─ src/
│  ├─ main/                 # Electron main process
│  │  ├─ ai/               # AI client, prompts, input validation, and tests
│  │  ├─ ipc/               # IPC handler registration
│  │  ├─ utils/             # Clipboard, settings, window, and system handlers
│  │  ├─ windows/           # Main and settings windows
│  │  ├─ main.ts            # Entry point
│  │  ├─ menu.ts            # Application menu
│  │  └─ tray.ts            # Tray icon and context menu
│  ├─ preload/              # contextBridge API
│  ├─ renderer/             # React UI
│  │  ├─ components/        # Layout, navbar, and shadcn/ui primitives
│  │  ├─ hooks/             # Shared React hooks
│  │  ├─ pages/             # home and settings (general, ai, about)
│  │  └─ index.css          # Tailwind imports and theme tokens
│  └─ types/                # Shared types, IPC channels, and enums
├─ forge.config.mts         # Electron Forge: Vite plugin, makers, fuses
├─ components.json          # shadcn/ui configuration
└─ vite.*.config.mts        # Vite configuration for each process
```

## Limitations

- Only **text** is recorded. Images and files are ignored.
- There is no global hotkey and no search. Open the app from the tray.
- History grows without limit. There is no retention policy or size cap.
- The `theme` setting exists, but the UI always follows the operating system's light or dark appearance.
- Automatic paste on Linux depends on X11.
- Packaged builds are unsigned.

## License

MIT
