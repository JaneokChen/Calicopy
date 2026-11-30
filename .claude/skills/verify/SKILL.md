---
name: verify
description: 验证 easyPaste 的改动:依次跑 oxlint + oxfmt 检查、TypeScript 类型检查,并按需启动 Electron 应用确认能跑起来。当用户说"验证一下""检查一下""跑跑检查""能不能过""提交前确认""看看有没有问题",或英文 verify / run checks / typecheck 时使用。不用于修 bug、写测试或性能分析。
argument-hint: "[quick]"
allowed-tools:
  - "Bash(pnpm lint:*)"
  - "Bash(pnpm typecheck:*)"
  - "Bash(pnpm start:*)"
  - "Bash(tail:*)"
  - "Bash(pkill -f easyPaste/node_modules/.bin/electron-forge:*)"
  - "Bash(pkill -f easyPaste/node_modules/electron/dist/Electron.app:*)"
---

# 验证 easyPaste 改动

## 何时使用

- 改完代码、准备提交前
- 用户问"这样能跑吗""有没有问题""能不能过"
- **不用于**:定位或修复 bug、写测试、性能分析

## 步骤 1 — 静态检查

```bash
pnpm lint        # oxlint + oxfmt --check
pnpm typecheck   # tsc --noEmit
```

两步独立执行:即使 lint 失败也继续跑 typecheck,最后一起汇总。

## 步骤 2 — 启动验证

参数是 `quick` 时跳过本步。

`pnpm start` 是常驻进程,不能前台跑:

1. 用 Bash 的 `run_in_background` 执行 `pnpm start > /tmp/easypaste-verify.log 2>&1`
2. 轮询日志,最多等 **90 秒**,等待成功或失败信号
3. 无论结果如何,收尾都要执行:

```bash
pkill -f "easyPaste/node_modules/.bin/electron-forge"
pkill -f "easyPaste/node_modules/electron/dist/Electron.app"
```

### 信号判断

**成功** —— 日志里同时出现下面两行,且没有任何失败信号:

```
[@electron-forge/plugin-vite] target built src/preload/preload.ts
[@electron-forge/plugin-vite] target built src/main/main.ts
```

**失败** —— 出现任一即失败:

- `Build failed with`
- `App threw an error during load`
- `[ELIFECYCLE] Command failed`

**噪音** —— 下面这些不算失败,忽略即可:

- `Port 5173 is in use`
- `GPU process exited unexpectedly`
- `Network service crashed`
- `error messaging the mach port`
- 收尾 pkill 之后出现的 `exit code 143`

90 秒内既无成功也无失败信号:报告"启动超时",并附上日志最后 30 行。

## 输出格式

- 每步一行 `PASS` / `FAIL`;启动验证写清"成功启动"或具体失败行
- 失败时贴原始报错(含文件路径和行号),不要转述
- **不要自动改代码**;只有纯格式问题时提示"可以跑 `pnpm lint:fix`",等用户确认

## 快速模式

`/verify quick` 只执行步骤 1。
