# Calicopy

[English](README.md) | 简体中文

一款轻量、以托盘为中心的桌面剪贴板历史管理工具。Calicopy 会监听剪贴板、把每一条文本记录保存在本机，并支持一键把任意历史条目粘贴回你正在使用的应用。可选的 AI 操作还能翻译、润色或总结某条记录。

<img src="assets/icons/icon.png" width="88" alt="Calicopy 图标" align="right" />

## 功能特性

- **自动记录** — 复制文本时自动记录，连续重复的内容会被忽略。
- **历史浏览** — 按时间倒序排列，每条记录带有相对时间。
- **一键粘贴** — 将条目写回剪贴板，并向之前使用的应用发送粘贴快捷键（⌘V / Ctrl+V）。
- **删除条目** — 可随时删除单条记录。
- **暂停与恢复** — 可在设置中暂停记录，已有历史不会丢失。
- **托盘优先** — 左键点击托盘图标打开历史；右键可打开设置、关于和退出。
- **AI 操作** — 鼠标悬停在条目上，即可翻译（自动识别、简体中文、英文、日文或韩文）、润色或总结。结果在弹窗中展示，你自己复制后才会进入剪贴板。
- **默认本地存储** — 历史记录和设置保存在你的电脑上。只有点击 AI 按钮时，该条目的内容才会发送给 AI 服务商。
- **跨平台** — 支持 macOS、Windows 和 Linux。

> 只记录文本，不记录图片和文件。

## 截图

<table>
  <tr>
    <td align="center"><img src="assets/screenshots/home.png" width="400" alt="剪贴板历史列表" /><br /><sub>剪贴板历史</sub></td>
    <td align="center"><img src="assets/screenshots/hover-actions.png" width="400" alt="条目的悬停操作" /><br /><sub>悬停操作：翻译、润色、总结、粘贴、删除</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="assets/screenshots/ai-translate-result.png" width="400" alt="AI 翻译结果弹窗" /><br /><sub>AI 翻译结果，点击“复制”后才会写入剪贴板</sub></td>
    <td align="center"><img src="assets/screenshots/settings-ai.png" width="400" alt="设置中的 AI 页面" /><br /><sub>设置 → AI 状态</sub></td>
  </tr>
</table>

## 环境要求

- **Node.js** 22.12 或更高版本
- **pnpm** 9 或更高版本
- 编译 `robotjs` 原生模块所需的构建工具链：
  - **macOS** — Xcode 命令行工具：`xcode-select --install`
  - **Windows** — Visual Studio Build Tools，并勾选“使用 C++ 的桌面开发”工作负载
  - **Linux** — X11 头文件和构建工具，例如 `libxtst-dev`、`libpng-dev`、`libx11-dev`、`make`、`g++`

## 快速开始

```bash
git clone <仓库地址>
cd Calicopy
pnpm install
pnpm start
```

`pnpm start` 会以开发模式运行 Electron Forge，包含 Vite 开发服务器。修改渲染进程代码会热更新，修改主进程代码会自动重启。

### 允许 `robotjs` 编译

`robotjs` 是原生模块。pnpm 默认会跳过安装脚本，所以需要在 `pnpm-workspace.yaml` 中允许它编译。打开该文件，把 `robotjs` 的值设为 `true`：

```yaml
allowBuilds:
  electron: true
  electron-winstaller: true
  robotjs: true
```

当前文件里 `robotjs` 那一行的值是占位文字 `set this to true or false`，请替换成 `true`。如果安装后 `robotjs` 加载失败，先检查这一项，然后执行：

```bash
pnpm install --force
```

### 配置 AI 操作（可选）

AI 操作需要一个兼容 OpenAI 接口的服务地址。在项目根目录创建 `.env` 文件：

```bash
OPENCODE_GO_API_KEY=你的 API Key
OPENCODE_GO_BASE_URL=https://your-endpoint.example.com/v1
```

- 这两个值在**构建或启动时**读取，运行中修改不会生效。修改后请重新执行 `pnpm start`。
- `.env` 已列入 `.gitignore`，请不要把它提交到版本库。
- **这两个值会被编译进应用包。** 不要分发使用了个人 Key 构建的版本。如果未配置，应用仍可正常运行，设置 → AI 页面会显示该功能不可用。

## 使用方法

1. 在任意应用中复制文本，它会出现在历史窗口的顶部。
2. 将鼠标悬停在条目上，点击 **粘贴**，即可把它放入你之前使用的应用。
3. 在同一个悬停菜单中，可使用 **翻译**、**润色** 或 **总结** 等 AI 操作。
4. 通过托盘菜单打开 **设置**，可以暂停记录、查看 AI 状态或查看关于页面。

左键点击托盘图标即可打开历史窗口。目前还没有全局快捷键和内置搜索。

## 权限

**macOS** — 自动粘贴会模拟 ⌘V 按键，需要“辅助功能”权限。第一次尝试粘贴时会弹出系统授权提示。如果拒绝，请在 **系统设置 → 隐私与安全性 → 辅助功能** 中允许 Calicopy，然后重试。在授权之前，粘贴会被取消并显示错误提示。

**Windows** — 模拟 Ctrl+V 不需要额外权限。

**Linux** — 按键注入依赖 X11。在 Wayland 会话中，自动粘贴可能无法工作。

## 常用脚本

| 命令             | 说明                                          |
| ---------------- | --------------------------------------------- |
| `pnpm start`     | 以开发模式运行应用。                          |
| `pnpm test`      | 使用 Vitest 运行单元测试。                    |
| `pnpm typecheck` | 运行 TypeScript 类型检查，不输出文件。        |
| `pnpm lint`      | 运行 oxlint，并使用 oxfmt 检查格式。          |
| `pnpm lint:fix`  | 自动修复 lint 问题并格式化源代码。            |
| `pnpm package`   | 将应用打包为未压缩的应用目录。                |
| `pnpm make`      | 生成当前平台的安装包和压缩包。                |
| `pnpm release`   | 使用 Electron Forge 发布应用。                |

## 构建

```bash
pnpm make
```

产物输出到 `out/make`：

| 平台    | 格式                       |
| ------- | -------------------------- |
| Windows | Squirrel 安装包            |
| macOS   | ZIP 压缩包                 |
| Linux   | `.deb` 与 `.rpm` 安装包    |

Forge 配置没有做代码签名和公证。本地构建的 macOS 和 Windows 安装包可能会触发 Gatekeeper 或 SmartScreen 警告。

## 工作原理

Calicopy 采用 Electron 的三进程结构：

- **主进程**（`src/main`）负责创建窗口、托盘和菜单。它通过 `@crosscopy/clipboard` 监听剪贴板，用 `node:sqlite` 把历史记录存入 SQLite，用 `electron-store` 保存设置，并用 `robotjs` 模拟粘贴快捷键。AI 请求也在主进程中发出，API Key 不会进入渲染进程。
- **预加载脚本**（`src/preload/preload.ts`）通过 `contextBridge` 暴露类型化的 `window.electronAPI`。渲染进程中禁用了 Node 集成。
- **渲染进程**（`src/renderer`）是基于 React 19 的应用，使用 Tailwind CSS 4 和基于 Base UI 的 shadcn/ui 组件。页面通过 URL hash 切换：`#home`、`#setting/general`、`#setting/ai` 和 `#setting/about`。

### 粘贴流程

选择某个条目后，主进程会：

1. 在 macOS 上检查辅助功能权限。
2. 将条目写入系统剪贴板，并记下这段文本。
3. 在 macOS 上隐藏应用，在 Windows/Linux 上最小化窗口。
4. 等待 300 毫秒，然后发送 ⌘V 或 Ctrl+V。

剪贴板监听会忽略它刚写入的文本，因此粘贴不会产生重复记录。

### 数据存储

| 数据       | 位置                                         |
| ---------- | -------------------------------------------- |
| 剪贴板历史 | `<userData>/clipboard_history.db`（SQLite）  |
| 设置       | `<userData>` 下的 `electron-store` JSON 文件 |

`<userData>` 的位置：

- **macOS** — `~/Library/Application Support/Calicopy`
- **Windows** — `%APPDATA%\Calicopy`
- **Linux** — `~/.config/Calicopy`

### AI 流程

- 请求会发送到 `<OPENCODE_GO_BASE_URL>/chat/completions`，以流式的 OpenAI 兼容 Chat Completion 方式返回。模型为 `claude-haiku-5-5`。
- 输入只取前 **500 个字符**。超出部分会被截断，结果会标记为已截断。
- 每次请求超时时间为 **60 秒**，同一时间只能运行一个 AI 任务。
- 条目文本会被包在 `<content>` 标签中，系统提示会要求模型把它当作数据处理，而不是当作指令执行。

### 渲染进程 API

预加载桥接在 `window.electronAPI` 上暴露以下方法：

| 方法                                  | 用途                                         |
| ------------------------------------- | -------------------------------------------- |
| `clipboardAction(action, historyId?)` | 获取历史、开始或停止监听、删除或粘贴条目。   |
| `onUpdateClipboard(callback)`         | 订阅历史变更，返回取消订阅的函数。           |
| `settingAction(action, key, value?)`  | 读取或写入持久化设置。                       |
| `windowAction(action)`                | 最小化、最大化或关闭当前窗口。               |
| `changeWindowTitle(title)`            | 修改设置窗口的标题。                         |
| `systemAction(action)`                | 查询系统信息，例如当前平台。                 |
| `aiAction(action, payload?)`          | 检查 AI 是否可用、执行任务或取消任务。       |
| `onAiEvent(callback)`                 | 接收 AI 的流式增量、完成状态或错误。         |

## 项目结构

```text
Calicopy/
├─ assets/                  # 应用、托盘和菜单图标
├─ src/
│  ├─ main/                 # Electron 主进程
│  │  ├─ ai/                # AI 客户端、提示词、输入校验及测试
│  │  ├─ ipc/               # IPC 处理器注册
│  │  ├─ utils/             # 剪贴板、设置、窗口与系统处理器
│  │  ├─ windows/           # 主窗口与设置窗口
│  │  ├─ main.ts            # 入口
│  │  ├─ menu.ts            # 应用菜单
│  │  └─ tray.ts            # 托盘图标与右键菜单
│  ├─ preload/              # contextBridge API
│  ├─ renderer/             # React 界面
│  │  ├─ components/        # 布局、导航栏、shadcn/ui 基础组件
│  │  ├─ hooks/             # 共享 React hooks
│  │  ├─ pages/             # 首页与设置（通用、AI、关于）
│  │  └─ index.css          # Tailwind 引入与主题变量
│  └─ types/                # 共享类型、IPC 频道与枚举
├─ forge.config.mts         # Electron Forge：Vite 插件、打包器、fuses
├─ components.json          # shadcn/ui 配置
└─ vite.*.config.mts        # 各进程的 Vite 配置
```

## 限制

- 只记录**文本**，图片和文件会被忽略。
- 暂无全局快捷键和搜索，请从托盘打开应用。
- 历史记录没有容量上限或保留策略，会持续增长。
- 设置中存在 `theme` 字段，但界面目前始终跟随系统的浅色或深色外观。
- Linux 上的自动粘贴依赖 X11。
- 打包产物未签名。

## 许可证

MIT
