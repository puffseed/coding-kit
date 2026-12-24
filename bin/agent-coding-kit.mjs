#!/usr/bin/env node
/**
 * 业务说明：agent-coding-kit CLI（零依赖）· 命令入口（参数解析 + 命令分发）
 * 模块结构：lib/constants.mjs（文本资产）→ lib/utils.mjs（工具）→ lib/detect.mjs（形态检测）
 *           → lib/agents-stub.mjs（AGENTS.md 薄桩）/ lib/ui-integrate.mjs（UI 接入）
 * - init：业务仓接入总装入口——
 *   ① AGENTS.md 薄桩（不存在则生成；已有则文末追加标记小节 SENRO-KIT:BEGIN/END，绝不覆盖原正文；--force 仅重刷本节）
 *   ② AI 工具规则入口同步（rules-sync：.cursor/rules/senro-kit.mdc / CLAUDE.md / copilot-instructions.md
 *      幂等写入自足硬规则摘要——各 AI 工具真正自动加载的入口，根治「AI 不守规则 / 自定主题变量」）
 *   ③ UI 组件接入：检测业务仓形态（Nuxt / Vue3）与入口文件，交互选择方式 A（全量根入口）/ 方式 B（按需编排）
 *      后自动接入——无相关文件则创建，已有文件只做「标记段内新增」，绝不覆盖原内容；
 *      接入状态从代码标记段推导（单一事实源），幂等可重跑；--mode=a|b 供 CI / 无 TTY 直传
 * - auto-init：postinstall 自动钩子（经 INIT_CWD 定位消费方仓根，静默生成薄桩 + 打印下一步提示；
 *   pnpm 等阻断 install 脚本的环境拿不到提示，属尽力而为，接入以 npx agent-coding-kit init 为准）
 * - doctor：校验消费方接入（包已安装 / 入口小节存在 / UI 接入状态（由代码推导）/ peer 依赖齐备 / 可解析性）
 *
 * 用法：
 *   npm i agent-coding-kit
 *   npx agent-coding-kit init                # 交互选择方式 A / B 并自动接入
 *   npx agent-coding-kit init --mode=a       # CI / 无 TTY 直传方式
 *   npx agent-coding-kit init --force        # 仅重刷 AGENTS.md 中的 SENRO-KIT 小节
 *   npx agent-coding-kit doctor
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import readline from 'node:readline/promises'
import { MARK_BEGIN, MANUAL_GUIDE_A, PKG_NAME } from './lib/constants.mjs'
import { initAt } from './lib/agents-stub.mjs'
import { checkPeer, detectUiState, findVueEntry, resolvePkgRoot } from './lib/detect.mjs'
import { collectRuleEntryPaths, syncAgentRuleEntries } from './lib/rules-sync.mjs'
import { applyHostShims, collectHostShims, SHIM_MARK_BEGIN } from './lib/shim.mjs'
import { integrateModeB, integrateNuxtModeA, integrateVueModeA } from './lib/ui-integrate.mjs'
import { readJson } from './lib/utils.mjs'

/** 方式 A / B 交互提问（非 TTY 返回 null，走 --mode 直传） */
async function askModeInteractive() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) return null
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  try {
    console.log('\n请选择 coding-ui 组件接入方式：')
    console.log('  A · 全量根入口（推荐）——app.use 一步完成组件注册 + 五件套样式 + 外观初始化；样式另引一条聚合 CSS')
    console.log('  B · 按需组合根 —— 只 import 实际组件 + configureAppearance/useAppearance 手动编排（生成参考模板）')
    const answer = (await rl.question('方式 A / B？（默认 A，回车确认）：')).trim().toLowerCase()
    return answer === 'b' ? 'b' : 'a'
  } catch {
    return null
  } finally {
    rl.close()
  }
}

async function cmdInit({ force, mode }) {
  const rootDir = process.cwd()

  // ① AGENTS.md 薄桩 + AI 工具规则入口同步（pnpm 阻断 postinstall 时此处自愈补齐）
  initAt(rootDir, { force })
  syncAgentRuleEntries(rootDir, { force })

  // ② UI 组件接入（--force 语义仅限 AGENTS.md 小节，UI 段由幂等标记管理）
  const uiState = detectUiState(rootDir)
  if (uiState.integrated) {
    console.log(`[agent-coding-kit] UI 组件已接入（${uiState.where ? relOf(uiState.where, rootDir) : uiState.framework.type}），跳过——如需更换接入方式，请移除对应 SENRO-KIT:UI 标记段后重跑 init`)
    // 已接入旧仓升级路径：补齐宿主垫片（幂等）
    const pkgRootExisting = resolvePkgRoot()
    if (pkgRootExisting) applyHostShims(rootDir, pkgRootExisting, console.log)
    return
  }

  let resolvedMode = mode
  if (!resolvedMode) resolvedMode = await askModeInteractive()
  if (!resolvedMode) {
    console.log('[agent-coding-kit] 非交互环境未指定 --mode，本次跳过 UI 自动接入。')
    console.log('  手动执行：npx agent-coding-kit init --mode=a（全量根入口）或 --mode=b（按需编排）')
    return
  }

  const { framework } = uiState
  if (!framework.type) {
    console.error('[agent-coding-kit] 未识别出业务仓技术栈（未检测到 vue 依赖 / nuxt.config），请先初始化项目或手动接入：')
    console.log(MANUAL_GUIDE_A)
    process.exitCode = 1
    return
  }

  let ok = false
  if (resolvedMode === 'a') {
    if (framework.type === 'nuxt') {
      ok = integrateNuxtModeA(rootDir, framework.configPath, console.log)
    } else {
      ok = integrateVueModeA(rootDir, findVueEntry(rootDir), console.log)
    }
  } else {
    ok = integrateModeB(rootDir, framework, console.log)
  }

  if (ok) {
    // UI 接入落盘后再垫片（全新仓此时已有 src/main.ts，可自动创建 vite.config.ts）
    const pkgRoot = resolvePkgRoot()
    if (pkgRoot) applyHostShims(rootDir, pkgRoot, console.log)
    console.log('\n[agent-coding-kit] UI 接入完成。建议运行 npx agent-coding-kit doctor 校验，并启动项目验证页面渲染。')
  }
}

function relOf(absPath, rootDir) {
  return absPath.replace(rootDir, '').replace(/^[\\/]/, '')
}

/** postinstall 钩子：安装即用（一条命令 npm i agent-coding-kit 完成装包 + 薄桩 + 下一步提示） */
function cmdAutoInit() {
  const initCwd = process.env.INIT_CWD ? resolve(process.env.INIT_CWD) : null
  // 无 INIT_CWD（非 npm 生命周期）或落在包自身仓根 / node_modules 内 → 不落盘
  if (!initCwd) return
  const pkgRoot = dirname(fileURLToPath(import.meta.url))
  if (initCwd === resolve(pkgRoot, '..')) return
  if (initCwd.includes('node_modules')) return
  const created = initAt(initCwd, { quiet: false })
  syncAgentRuleEntries(initCwd, {})
  const ui = detectUiState(initCwd)
  if (created || !ui.integrated) {
    console.log('[agent-coding-kit] 下一步：npx agent-coding-kit init 选择 UI 接入方式（A · 全量根入口 / B · 按需编排）')
  }
}

function cmdDoctor() {
  const problems = []

  // 1) 包已安装
  const pkgRoot = resolvePkgRoot()
  if (!pkgRoot) {
    problems.push(`依赖未安装：未找到 ${PKG_NAME}（先执行 npm i ${PKG_NAME}）`)
  } else {
    console.log(`[agent-coding-kit] 包安装根：${pkgRoot}`)

    // 2) 包内真入口存在
    const agentsPath = join(pkgRoot, 'AGENTS.md')
    if (existsSync(agentsPath)) {
      console.log('[agent-coding-kit] 包内 AGENTS.md 存在 ✓')
    } else {
      problems.push(`包内 AGENTS.md 缺失（预期 ${agentsPath}）`)
    }

    // 3) AI 规则入口小节存在（薄桩或追加进自有 AGENTS.md）
    const stubPath = resolve(process.cwd(), 'AGENTS.md')
    if (existsSync(stubPath)) {
      const body = readFileSync(stubPath, 'utf8')
      if (body.includes(MARK_BEGIN)) {
        console.log('[agent-coding-kit] AGENTS.md 含 coding-kit 接入小节 ✓')
      } else {
        console.log('[agent-coding-kit] AGENTS.md 存在但未含 coding-kit 接入小节（请人工确认指向包内入口，或执行 npx agent-coding-kit init）')
      }
    } else {
      problems.push('业务仓根 AGENTS.md 缺失（执行 npx agent-coding-kit init）')
    }

    // 3.5) AI 工具规则入口同步状态（Cursor / Claude / Copilot——各工具真正自动加载的文件）
    const rulePaths = collectRuleEntryPaths(process.cwd())
    const ruleLabels = { cursor: 'Cursor 规则（.cursor/rules/senro-kit.mdc）', claude: 'CLAUDE.md 规则小节', copilot: 'copilot-instructions.md 规则小节' }
    for (const [key, label] of Object.entries(ruleLabels)) {
      const p = rulePaths[key]
      if (!existsSync(p)) {
        problems.push(`${label} 缺失（执行 npx agent-coding-kit init 自动生成）`)
      } else if (!readFileSync(p, 'utf8').includes(MARK_BEGIN)) {
        problems.push(`${label} 存在但未含硬规则标记段（执行 npx agent-coding-kit init --force 补齐）`)
      } else {
        console.log(`[agent-coding-kit] ${label} ✓`)
      }
    }
  }

  // 4) UI 接入状态（由代码标记段推导，与代码永远一致）
  const ui = detectUiState(process.cwd())
  if (ui.framework.type === null) {
    console.log('[agent-coding-kit] UI 接入状态：未识别技术栈（无 vue 依赖 / nuxt.config）')
  } else if (ui.integrated) {
    console.log(`[agent-coding-kit] UI 接入状态：已接入（${ui.where ? relOf(ui.where, process.cwd()) : ui.framework.type}）✓`)
  } else {
    console.log('[agent-coding-kit] UI 接入状态：未接入（执行 npx agent-coding-kit init 选择方式 A / B）')
  }

  // 5) peer 依赖（vue 必备 / sass 编译 scss 用）
  console.log(`[agent-coding-kit] vue ${checkPeer('vue') ? '✓' : '✗ 缺失（peer 依赖）'}`)
  if (!checkPeer('vue')) problems.push('peer 依赖 vue 缺失')
  console.log(`[agent-coding-kit] sass ${checkPeer('sass') ? '✓' : '✗ 缺失（编译 coding-ui scss 需要，锁 1.x）'}`)
  if (!checkPeer('sass')) problems.push('编译依赖 sass 缺失（需 1.x）')

  // 6) 包内入口可解析（exports 映射）
  const pkg = readJson(join(resolvePkgRoot() || '.', 'package.json'))
  if (pkg?.exports?.['.']) {
    console.log(`[agent-coding-kit] exports["."] → ${pkg.exports['.']} ✓`)
  }

  // 7) LargeModel 族宿主垫片（组件含 ~/* 导入时，构建配置须有 SENRO-KIT:SHIM 标记段）
  const ui2 = detectUiState(process.cwd())
  if (ui2.integrated && resolvePkgRoot()) {
    const shims = collectHostShims(resolvePkgRoot())
    const configs = ['vite.config.ts', 'vite.config.js', 'vite.config.mts', 'vite.config.mjs', 'nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs']
      .map((f) => resolve(process.cwd(), f))
      .filter((p) => existsSync(p))
    const shimmed = configs.some((p) => readFileSync(p, 'utf8').includes(SHIM_MARK_BEGIN))
    if (shims.length && !shimmed) {
      problems.push(`构建配置缺宿主垫片（~/* 导入 ${shims.length} 条，执行 npx agent-coding-kit init 自动补齐；否则运行时报 Failed to resolve import "~/*"）`)
    } else if (shims.length) {
      console.log(`[agent-coding-kit] 宿主垫片（~/* → shims-host）✓（${shims.length} 条）`)
    }
  }

  if (problems.length) {
    console.error('\n[agent-coding-kit] doctor 未通过：')
    for (const p of problems) console.error(`  - ${p}`)
    process.exitCode = 1
    return
  }
  console.log('\n[agent-coding-kit] doctor 全项通过 ✓')
}

const [, , command, ...args] = process.argv

/** 解析 --mode=a|b 或 --mode a|b */
function parseMode(list) {
  for (let i = 0; i < list.length; i++) {
    const m = /^--mode[= ]?(a|b)$/i.exec(list[i])
    if (m) return m[1].toLowerCase()
    if (list[i] === '--mode' && /^(a|b)$/i.test(list[i + 1] || '')) return list[i + 1].toLowerCase()
  }
  return null
}

switch (command) {
  case 'init':
    cmdInit({ force: args.includes('--force'), mode: parseMode(args) })
    break
  case 'auto-init':
    cmdAutoInit()
    break
  case 'doctor':
    cmdDoctor()
    break
  default:
    console.log('用法：coding-kit <init|auto-init|doctor> [--force] [--mode=a|b]')
    console.log('  init          交互选择 UI 接入方式（A 全量根入口 / B 按需编排）并自动接入')
    console.log('  init --mode=a CI / 无 TTY 直传方式')
    console.log('  init --force  仅重刷 AGENTS.md 中的 SENRO-KIT 小节')
    console.log('  doctor        校验包安装 / 薄桩 / UI 接入状态 / peer 依赖 / exports 可解析')
    process.exitCode = command ? 1 : 0
}
