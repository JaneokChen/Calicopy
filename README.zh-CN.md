# easyPaste

[English](README.md) | 简体中文

一款轻量、以托盘为中心的桌面剪贴板历史管理工具。easyPaste 会监听剪贴板、在本地保存每一条文本记录，并支持一键把任意历史条目粘贴回你正在使用的应用。

<img src="assets/app.png" width="88" alt="easyPaste 图标" align="right" />

## 功能特性

- **自动记录** — 复制文本时会自动记录；连续重复的内容会被忽略。
- **历史浏览** — 按时间倒序展示，每条记录带有相对时间戳。
- **一键粘贴** — 将条目写回剪贴板，并向之前聚焦的应用发送粘贴快捷键（⌘V / Ctrl+V）。
- **暂停与恢复** — 可在设置中暂停记录，已有历史不会丢失。
- **删除条目** — 随时删除单条历史记录。
- **托盘优先** — 左键点击托盘图标打开历史；右键打开设置、关于和退出。
- **跟随系统外观** — 界面自动跟随操作系统的浅色/深色主题。
- **默认本地存储** — 剪贴板历史与设置保存在你的电脑上。只有当你点击 AI 操作（翻译、润色、摘要）时，该条目的内容才会发送给模型服务商。
- **AI 操作** — 将鼠标悬停在条目上即可翻译、润色或生成摘要。结果在预览面板中展示，点击「复制」后才会写入剪贴板。
- **跨平台** — 支持 macOS、Windows 和 Linux；macOS 使用无边框窗口与自定义标题栏。

## 技术栈

| 领域       | 选型                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 运行外壳   | [Electron](https://www.electronjs.org/) 45                                                                                                              |
| 界面       | [React](https://react.dev/) 19、[Tailwind CSS](https://tailwindcss.com/) 4、基于 [Base UI](https://base-ui.com/) 的 [shadcn/ui](https://ui.shadcn.com/) |
| 构建       | [Electron Forge](https://www.electronforge.io/) 8 + [Vite](https://vite.dev/) 8                                                                         |
| 语言       | TypeScript                                                                                                                                              |
| 剪贴板监听 | [`@crosscopy/clipboard`](https://www.npmjs.com/package/@crosscopy/clipboard)                                                                            |
| 历史存储   | [`node:sqlite`](https://nodejs.org/api/sqlite.html)                                                                                                     |
| 设置存储   | [`electron-store`](https://github.com/sindresorhus/electron-store)                                                                                      |
| 按键模拟   | [`robotjs`](https://github.com/octalmage/robotjs)                                                                                                       |
| 图标       | [Phosphor Icons](https://phosphoricons.com/)                                                                                                            |

## 环境要求

- **Node.js 22.12+**
- **pnpm 9+**
- 编译 `robotjs` 所需的原生构建工具链：
  - **macOS** — Xcode Command Line Tools（`xcode-select --install`）
  - **Windows** — 安装 Visual Studio Build Tools，并勾选“使用 C++ 的桌面开发”工作负载
  - **Linux** — X11 开发头文件与构建工具（例如 `libxtst`、`libpng`、`libx11`、`make`、`g++`）

## 快速开始

```bash
git clone <仓库地址>
cd easyPaste
pnpm install
pnpm start
```

`pnpm start` 会以开发模式启动 Electron Forge，包含 Vite 开发服务器、渲染进程 HMR 以及主进程热重启。

### 原生模块说明

`robotjs` 是原生模块，安装时必须编译。pnpm 默认会阻止 post-install 脚本，因此需要在 `pnpm-workspace.yaml` 中允许 `robotjs` 构建：

```yaml
allowBuilds:
  electron: true
  electron-winstaller: true
  robotjs: true
```

如果安装后 `robotjs` 加载失败，请确认其 `allowBuilds` 条目已设为 `true`，然后重新安装：

```bash
pnpm install --force
```

## 常用脚本

| 命令             | 说明                                      |
| ---------------- | ----------------------------------------- |
| `pnpm start`     | 以开发模式运行应用。                      |
| `pnpm package`   | 将应用打包为未打包的应用程序。            |
| `pnpm make`      | 构建当前平台的分发产物（安装包/压缩包）。 |
| `pnpm release`   | 使用 Electron Forge 发布应用。            |
| `pnpm lint`      | 运行 oxlint，并使用 oxfmt 检查格式。      |
| `pnpm lint:fix`  | 自动修复 lint 问题并格式化源文件。        |
| `pnpm typecheck` | 运行 TypeScript 类型检查（不输出文件）。  |

## 权限

在 **macOS** 上，自动粘贴会模拟 ⌘V 按键，因此需要“辅助功能”权限。第一次尝试粘贴时会触发系统授权提示。如果被拒绝，请在 **系统设置 → 隐私与安全性 → 辅助功能** 中允许 easyPaste，然后重试。在授权之前，粘贴会被中止并显示错误提示。

在 **Windows** 和 **Linux** 上，模拟 Ctrl+V 不需要额外权限。在 Linux 上，按键注入依赖 X11；在 Wayland 会话中自动粘贴可能无法工作。

## 工作原理

easyPaste 采用 Electron 标准的三进程结构：

- **主进程**（`src/main`）负责创建主窗口和设置窗口、托盘图标以及应用菜单。它通过 `@crosscopy/clipboard` 监听剪贴板，使用 SQLite 持久化历史记录，使用 `electron-store` 保存偏好设置，并通过 `robotjs` 模拟粘贴快捷键。
- **预加载脚本**（`src/preload/preload.ts`）通过 `contextBridge` 暴露类型化的 `window.electronAPI` 桥接接口。渲染进程中始终禁用 Node 集成。
- **渲染进程**（`src/renderer`）是使用 Tailwind CSS 与 shadcn/ui 组件构建的 React 应用。页面通过 URL hash 选择：`#home`、`#setting/general` 和 `#setting/about`。

点击粘贴时，主进程会：

1. 在 macOS 上检查辅助功能权限。
2. 将选中的条目写回系统剪贴板。
3. 隐藏应用（macOS）或最小化窗口（Windows/Linux）。
4. 等待 300 毫秒，然后向之前聚焦的应用发送 ⌘V / Ctrl+V。

剪贴板监听会忽略它刚刚写入的内容，因此粘贴条目不会产生重复的历史记录。

### 数据存储

| 数据       | 位置                                         |
| ---------- | -------------------------------------------- |
| 剪贴板历史 | `<userData>/clipboard_history.db`（SQLite）  |
| 设置       | `<userData>` 下的 `electron-store` JSON 文件 |

`<userData>` 对应路径：

- **macOS** — `~/Library/Application Support/easyPaste`
- **Windows** — `%APPDATA%\easyPaste`
- **Linux** — `~/.config/easyPaste`

### 渲染进程 API

预加载桥接在 `window.electronAPI` 上暴露以下方法：

| 方法                                  | 用途                                          |
| ------------------------------------- | --------------------------------------------- |
| `clipboardAction(action, historyId?)` | 获取历史、开始/停止监控、删除条目或粘贴条目。 |
| `onUpdateClipboard(callback)`         | 订阅历史变更；返回取消订阅函数。              |
| `settingAction(action, key, value?)`  | 读取或写入持久化设置。                        |
| `windowAction(action)`                | 最小化、最大化或关闭当前窗口。                |
| `changeWindowTitle(title)`            | 更新设置窗口标题。                            |
| `systemAction(action)`                | 查询当前平台。                                |

## 项目结构

```text
easyPaste/
├─ assets/                  # 应用、托盘和菜单图标
├─ src/
│  ├─ main/                 # Electron 主进程
│  │  ├─ ipc/               # IPC 处理器注册
│  │  ├─ utils/             # 剪贴板、设置、窗口与系统处理器
│  │  ├─ windows/           # 主窗口与设置窗口 BrowserWindow
│  │  ├─ main.ts            # 应用入口
│  │  ├─ menu.ts            # 应用菜单 + “始终置顶”
│  │  └─ tray.ts            # 托盘图标与右键菜单
│  ├─ preload/              # contextBridge API
│  ├─ renderer/             # React 界面
│  │  ├─ components/        # 布局、导航栏、shadcn/ui 基础组件
│  │  ├─ hooks/             # 共享 React hooks
│  │  ├─ pages/             # 首页 + 设置（通用/关于）
│  │  ├─ app.tsx            # 渲染进程入口组件
│  │  └─ index.css          # Tailwind 引入与主题变量
│  └─ types/                # 共享类型、IPC 频道、枚举
├─ forge.config.mts         # Electron Forge：Vite 插件、打包器、fuses
├─ components.json          # shadcn/ui 配置
└─ vite.*.config.mts        # 各进程的 Vite 配置
```

## 构建

```bash
pnpm make
```

分发产物会输出到 `out/make`：

- **Windows** — Squirrel 安装包
- **macOS** — ZIP 压缩包
- **Linux** — `.deb` 与 `.rpm` 包

当前 Forge 配置未设置代码签名与公证，因此 macOS 和 Windows 构建产物均未签名。运行本地构建的安装包时，用户可能需要绕过 Gatekeeper 或 SmartScreen 警告。

## 限制与路线图

- 目前仅捕获**文本**，不会记录图片和文件。
- 暂无全局快捷键或搜索功能——请从托盘打开应用并选择条目。
- 历史记录没有自动容量上限或保留策略，会持续增长。
- 设置类型中已定义 `theme` 字段，但界面目前始终跟随系统外观。

## 许可证

MIT
