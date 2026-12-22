#!/usr/bin/env node
/**
 * 业务说明：@senro/coding-kit CLI（零依赖）
 * - init：在业务仓根生成薄桩 AGENTS.md（已存在则跳过，--force 覆盖）+ .npmrc 片段注释模板
 * - doctor：校验消费方接入（包已安装 / 薄桩存在 / peer 依赖齐备 / 可解析性）
 *
 * 用法：
 *   npx @senro/coding-kit init [--force]
 *   npx @senro/coding-kit doctor
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PKG_NAME = '@senro/coding-kit'
const STUB_HEADER = '<!-- 由 @senro/coding-kit init 生成；请勿手改正文，升级包后重跑 npx @senro/coding-kit init --force -->'

const STUB_TEMPLATE = `${STUB_HEADER}
# 🧩 本仓 AI 编码规则入口（薄桩）

本仓编码规则唯一入口：\`node_modules/${PKG_NAME}/AGENTS.md\`。
- AI 工具先读本桩，再按包内 AGENTS.md 的「场景 → 最小加载矩阵」加载规范；
- 包内 AGENTS.md 中的相对链接（\`./coding-rules/...\`、\`coding-ui/...\`）一律解析到
  \`node_modules/${PKG_NAME}/\` 包内同名路径；
- 版本随 npm 包升级（\`npm up ${PKG_NAME}\`），业务仓不镜像资产正文。
`

const NPMRC_HINT = [
  `# ${PKG_NAME} 制品库（本地调试凭据；本文件请勿入库，访问令牌见 CNB 控制台）`,
  '@senro:registry=https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/',
  '//npm.cnb.cool/puffseed/ai-coding-kit/-/packages/:_authToken=<访问令牌>',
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

function cmdInit(force) {
  const target = resolve(process.cwd(), 'AGENTS.md')
  if (existsSync(target) && !force) {
    console.log(`[senro-kit] AGENTS.md 已存在，跳过生成（覆盖请加 --force）`)
    return
  }
  writeFileSync(target, STUB_TEMPLATE, 'utf8')
  console.log(`[senro-kit] 已生成薄桩 AGENTS.md${force ? '（--force 覆盖）' : ''}`)

  const npmrc = resolve(process.cwd(), '.npmrc')
  if (!existsSync(npmrc)) {
    writeFileSync(npmrc, `${NPMRC_HINT}\n`, 'utf8')
    console.log('[senro-kit] 已生成 .npmrc 模板（请补 <访问令牌>，且勿入库）')
  }
}

function cmdDoctor() {
  const problems = []

  // 1) 包已安装
  const pkgRoot = resolvePkgRoot()
  if (!pkgRoot) {
    problems.push(`依赖未安装：未找到 ${PKG_NAME}（先执行 npm i ${PKG_NAME}）`)
  } else {
    console.log(`[senro-kit] 包安装根：${pkgRoot}`)

    // 2) 包内真入口存在
    const agentsPath = join(pkgRoot, 'AGENTS.md')
    if (existsSync(agentsPath)) {
      console.log('[senro-kit] 包内 AGENTS.md 存在 ✓')
    } else {
      problems.push(`包内 AGENTS.md 缺失（预期 ${agentsPath}）`)
    }

    // 3) 薄桩存在
    const stubPath = resolve(process.cwd(), 'AGENTS.md')
    if (existsSync(stubPath)) {
      const head = readFileSync(stubPath, 'utf8').slice(0, 200)
      if (head.includes(STUB_HEADER.slice(0, 40))) {
        console.log('[senro-kit] 薄桩 AGENTS.md 存在且由 init 生成 ✓')
      } else {
        console.log('[senro-kit] 薄桩 AGENTS.md 存在（非 init 生成，请人工确认指向包内入口）')
      }
    } else {
      problems.push('业务仓根薄桩 AGENTS.md 缺失（执行 npx @senro/coding-kit init）')
    }
  }

  // 4) peer 依赖（vue 必备 / sass 编译 scss 用）
  console.log(`[senro-kit] vue ${checkPeer('vue') ? '✓' : '✗ 缺失（peer 依赖）'}`)
  if (!checkPeer('vue')) problems.push('peer 依赖 vue 缺失')
  console.log(`[senro-kit] sass ${checkPeer('sass') ? '✓' : '✗ 缺失（编译 coding-ui scss 需要，锁 1.x）'}`)
  if (!checkPeer('sass')) problems.push('编译依赖 sass 缺失（需 1.x）')

  // 5) 包内入口可解析（exports 映射）
  const pkg = readJson(join(resolvePkgRoot() || '.', 'package.json'))
  if (pkg?.exports?.['.']) {
    console.log(`[senro-kit] exports["."] → ${pkg.exports['.']} ✓`)
  }

  if (problems.length) {
    console.error('\n[senro-kit] doctor 未通过：')
    for (const p of problems) console.error(`  - ${p}`)
    process.exitCode = 1
    return
  }
  console.log('\n[senro-kit] doctor 全项通过 ✓')
}

const [, , command, ...args] = process.argv
switch (command) {
  case 'init':
    cmdInit(args.includes('--force'))
    break
  case 'doctor':
    cmdDoctor()
    break
  default:
    console.log('用法：senro-kit <init|doctor> [--force]')
    process.exitCode = command ? 1 : 0
}
