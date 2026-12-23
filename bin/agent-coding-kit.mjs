#!/usr/bin/env node
/**
 * 业务说明：agent-coding-kit CLI（零依赖）
 * - init：在业务仓根接入 AI 编码规则入口——AGENTS.md 不存在则生成薄桩；已存在（开发者自有）则在文末追加
 *   标记小节（SENRO-KIT:BEGIN/END），绝不覆盖原正文；--force 仅重刷本工具自己的小节
 * - auto-init：postinstall 自动钩子（经 INIT_CWD 定位消费方仓根，静默接入；包自身仓根与 node_modules 内不落盘）
 * - doctor：校验消费方接入（包已安装 / 入口小节存在 / peer 依赖齐备 / 可解析性）
 *
 * 用法：
 *   npm i agent-coding-kit --registry=https://npm.cnb.cool/puffseed/agent-coding-kit/-/packages/   # 一条命令安装 + 自动生成薄桩
 *   npx agent-coding-kit init [--force]
 *   npx agent-coding-kit doctor
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PKG_NAME = 'agent-coding-kit'
const REGISTRY = 'https://npm.cnb.cool/puffseed/agent-coding-kit/-/packages/'
const MARK_BEGIN = '<!-- SENRO-KIT:BEGIN（agent-coding-kit 自动接入小节；请勿手改，升级包后重跑 npx agent-coding-kit init --force 刷新本节） -->'
const MARK_END = '<!-- SENRO-KIT:END -->'

const STUB_SECTION = `${MARK_BEGIN}
# 🧩 AI 编码规则入口（coding-kit）

本仓编码规则唯一入口：\`node_modules/${PKG_NAME}/AGENTS.md\`。
- AI 工具先读本节，再按包内 AGENTS.md 的「场景 → 最小加载矩阵」加载规范；
- 包内 AGENTS.md 中的相对链接（\`./coding-rules/...\`、\`coding-ui/...\`）一律解析到
  \`node_modules/${PKG_NAME}/\` 包内同名路径；
- 版本随 npm 包升级（\`npm up ${PKG_NAME}\`），业务仓不镜像资产正文。

**运行时消费（v0.0.2+ 默认 dist 制品）**：
- \`import codingUI from '${PKG_NAME}'\` 走预构建 dist（ESM），样式引
  \`${PKG_NAME}/styles\`（聚合 CSS，含 ui-variables 五件套 + 组件样式）；
- LargeModel 族宿主能力垫片：vite \`resolve.alias\` 将 \`~/config/vendors\` 等
  \`~/*\` 路径指向宿主实现，或指向包内兜底桩 \`${PKG_NAME}/shims-host/*\`；
- 外观主题存储键：\`app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })\`
  （v0.0.2+ 外观单例挂 globalThis 注册表，对打包器模块复制免疫，无需 optimizeDeps.exclude）；
- workspace 链接共研开发时 \`resolve.conditions\` 加 \`'development'\` 走源码直出（HMR）。
${MARK_END}`

const STUB_TEMPLATE = `${STUB_SECTION}
`

const NPMRC_HINT = [
  `# ${PKG_NAME} 制品库（本地调试凭据；本文件请勿入库，访问令牌见 CNB 控制台）`,
  `# 安装：npm i ${PKG_NAME} --registry=${REGISTRY}`,
  `${REGISTRY}:_authToken=<访问令牌>`,
].join('\n')

/** 解析包安装根（本包内的 AGENTS.md 所在目录） */
function resolvePkgRoot() {
  try {
    const require = createRequire(resolve(process.cwd(), 'package.json'))
    return dirname(require.resolve(`${PKG_NAME}/package.json`))
  } catch {
    return null
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}

/** 检测 vue / sass 是否可用（peer 依赖由消费方自备） */
function checkPeer(name) {
  try {
    createRequire(resolve(process.cwd(), 'package.json')).resolve(name)
    return true
  } catch {
    return false
  }
}

function initAt(rootDir, { force = false, quiet = false } = {}) {
  const say = (msg) => { if (!quiet) console.log(msg) }
  const target = resolve(rootDir, 'AGENTS.md')
  const npmrc = resolve(rootDir, '.npmrc')
  let touched = false

  if (!existsSync(target)) {
    // 情况一：无 AGENTS.md → 生成薄桩
    writeFileSync(target, STUB_TEMPLATE, 'utf8')
    say('[agent-coding-kit] 已生成薄桩 AGENTS.md')
    touched = true
  } else {
    const content = readFileSync(target, 'utf8')
    const hasSection = content.includes(MARK_BEGIN)
    if (!hasSection) {
      // 情况二：开发者自有 AGENTS.md → 文末追加小节，不覆盖原正文
      const sep = content.endsWith('\n') ? '\n---\n\n' : '\n\n---\n\n'
      writeFileSync(target, `${content}${sep}${STUB_SECTION}\n`, 'utf8')
      say('[agent-coding-kit] 检测到已有 AGENTS.md：已在文末追加「AI 编码规则入口」小节（原正文未改动）')
      touched = true
    } else if (force) {
      // 情况三：--force → 仅重刷本工具的小节，其余正文保持原样
      const beginIdx = content.indexOf(MARK_BEGIN)
      const endIdx = content.indexOf(MARK_END)
      if (endIdx === -1) {
        console.error('[agent-coding-kit] AGENTS.md 存在 SENRO-KIT:BEGIN 标记但缺少 END 标记，请人工检查该文件')
        process.exitCode = 1
        return false
      }
      const refreshed = content.slice(0, beginIdx) + STUB_SECTION + content.slice(endIdx + MARK_END.length)
      writeFileSync(target, refreshed, 'utf8')
      say('[agent-coding-kit] 已重刷 AGENTS.md 中的 SENRO-KIT 小节（--force，其余正文未改动）')
      touched = true
    } else {
      say('[agent-coding-kit] AGENTS.md 已含 coding-kit 接入小节，跳过（重刷请加 --force）')
    }
  }

  if (!existsSync(npmrc)) {
    writeFileSync(npmrc, `${NPMRC_HINT}\n`, 'utf8')
    say('[agent-coding-kit] 已生成 .npmrc 模板（请补 <访问令牌>，且勿入库）')
  }
  return touched
}

function cmdInit(force) {
  initAt(process.cwd(), { force })
}

/** postinstall 钩子：安装即用（一条命令 npm i agent-coding-kit 完成装包 + 薄桩） */
function cmdAutoInit() {
  const initCwd = process.env.INIT_CWD ? resolve(process.env.INIT_CWD) : null
  // 无 INIT_CWD（非 npm 生命周期）或落在包自身仓根 / node_modules 内 → 不落盘
  if (!initCwd) return
  const pkgRoot = dirname(fileURLToPath(import.meta.url))
  if (initCwd === resolve(pkgRoot, '..')) return
  if (initCwd.includes('node_modules')) return
  const created = initAt(initCwd, { quiet: false })
  if (created) {
    console.log('[agent-coding-kit] 安装完成：AI 编码规则入口已接入 AGENTS.md，可直接使用')
  }
}

function cmdDoctor() {
  const problems = []

  // 1) 包已安装
  const pkgRoot = resolvePkgRoot()
  if (!pkgRoot) {
    problems.push(`依赖未安装：未找到 ${PKG_NAME}（先执行 npm i ${PKG_NAME} --registry=${REGISTRY}）`)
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
  }

  // 4) peer 依赖（vue 必备 / sass 编译 scss 用）
  console.log(`[agent-coding-kit] vue ${checkPeer('vue') ? '✓' : '✗ 缺失（peer 依赖）'}`)
  if (!checkPeer('vue')) problems.push('peer 依赖 vue 缺失')
  console.log(`[agent-coding-kit] sass ${checkPeer('sass') ? '✓' : '✗ 缺失（编译 coding-ui scss 需要，锁 1.x）'}`)
  if (!checkPeer('sass')) problems.push('编译依赖 sass 缺失（需 1.x）')

  // 5) 包内入口可解析（exports 映射）
  const pkg = readJson(join(resolvePkgRoot() || '.', 'package.json'))
  if (pkg?.exports?.['.']) {
    console.log(`[agent-coding-kit] exports["."] → ${pkg.exports['.']} ✓`)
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
switch (command) {
  case 'init':
    cmdInit(args.includes('--force'))
    break
  case 'auto-init':
    cmdAutoInit()
    break
  case 'doctor':
    cmdDoctor()
    break
  default:
    console.log('用法：coding-kit <init|auto-init|doctor> [--force]')
    process.exitCode = command ? 1 : 0
}
