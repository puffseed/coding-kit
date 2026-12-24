/**
 * 业务说明：UI 组件自动接入层（方式 A · 全量根入口 / 方式 B · 按需编排）
 * - 方式 A：Vue 3 入口标记段内新增（幂等 / 防双重注册 / 锚点安全，绝不强插）；
 *   全新空仓创建标准入口模板；Nuxt 落插件 + css 数组追加
 * - 方式 B：仅生成 .example 参考模板（不参与构建，绝非可执行接入）
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { MANUAL_GUIDE_A, MODE_B_EXAMPLE, PKG_NAME, UI_MARK_BEGIN, UI_MARK_END } from './constants.mjs'
import { findFirstExisting, hasKitReference, stripUiMarked } from './utils.mjs'
import { storageKeyFor } from './detect.mjs'

// ---------------------------------------------------------------------------
// 方式 A · 全量根入口 —— Vue 3 + Vite
// ---------------------------------------------------------------------------

function buildImportBlock() {
  return [UI_MARK_BEGIN, `import codingUI from '${PKG_NAME}/coding-ui'`, `import '${PKG_NAME}/styles'`, UI_MARK_END]
}

function buildUseBlock(rootDir) {
  return [UI_MARK_BEGIN, `app.use(codingUI, { appearanceStorageKey: '${storageKeyFor(rootDir)}' })`, UI_MARK_END]
}

/** import 区插入位：首个 import 行之前；无 import 时插入到首个非空非注释行之前 */
function findImportInsertIndex(lines) {
  const importIdx = lines.findIndex((l) => /^import[\s{*]/.test(l))
  if (importIdx !== -1) return importIdx
  const codeIdx = lines.findIndex((l) => l.trim() && !/^(\/\/|\/\*|\*)/.test(l))
  return codeIdx === -1 ? lines.length : codeIdx
}

/** app.use 插入锚点：.mount( 行之前；否则 createApp( 行之后；单行链式挂载等不安全场景返回 -1 */
function findUseAnchor(lines) {
  const createIdx = lines.findIndex((l) => /createApp\s*\(/.test(l))
  if (createIdx === -1) return -1
  if (/\.mount\s*\(/.test(lines[createIdx])) return -1
  for (let i = createIdx + 1; i < lines.length; i++) {
    if (/\.mount\s*\(/.test(lines[i])) return i
    if (/^\s*(const|let|var|function|export)\b/.test(lines[i]) && !/\.use\s*\(/.test(lines[i])) return i
  }
  return createIdx + 1
}

function relPath(absPath, rootDir) {
  return absPath ? absPath.replace(rootDir, '').replace(/^[\\/]/, '') : null
}

export function integrateVueModeA(rootDir, entryPath, say) {
  const rel = relPath(entryPath, rootDir)

  // 情况一：入口文件不存在（全新空仓）→ 创建标准入口模板（仅在确认 vue 存在时）
  if (!entryPath) {
    const srcDir = resolve(rootDir, 'src')
    const mainPath = resolve(srcDir, 'main.ts')
    const appPath = resolve(srcDir, 'App.vue')
    if (existsSync(mainPath) || existsSync(appPath)) {
      say('[agent-coding-kit] 未找到标准入口（src/main.ts 等），且已有 src 目录文件——不自动创建，请手动接入：')
      say(MANUAL_GUIDE_A)
      return false
    }
    mkdirSync(srcDir, { recursive: true })
    writeFileSync(appPath, [
      '<template>',
      '  <SeedButton type="primary" variant="pearl" @click="handleClick">agent-coding-kit 已接入（方式 A · 全量根入口）</SeedButton>',
      '</template>',
      '',
      '<script setup lang="ts">',
      'const handleClick = () => {}',
      '</script>',
      '',
    ].join('\n'), 'utf8')
    writeFileSync(mainPath, [
      `import { createApp } from 'vue'`,
      `import App from './App.vue'`,
      ``,
      ...buildImportBlock(),
      ``,
      `const app = createApp(App)`,
      ``,
      ...buildUseBlock(rootDir),
      ``,
      `app.mount('#app')`,
      ``,
    ].join('\n'), 'utf8')
    say(`[agent-coding-kit] 全新仓：已创建 src/main.ts + src/App.vue（方式 A 全量接入，含示例按钮）`)
    return true
  }

  // 情况二：入口文件已存在 → 只做标记段内新增 / 刷新
  const raw = readFileSync(entryPath, 'utf8')
  let lines = raw.split('\n')

  // 幂等：已有标记段 → 刷新标记段内容（工具管辖，标记段外不动）
  const stripped = stripUiMarked(lines)
  if (stripped.broken) {
    console.error(`[agent-coding-kit] ${rel} 存在 SENRO-KIT:UI:BEGIN 标记但缺少 END 标记，请人工检查该文件`)
    process.exitCode = 1
    return false
  }
  lines = stripped.lines

  // 防双重注册：无标记但业务已手写 agent-coding-kit 引用 → 跳过插码
  if (!stripped.found && hasKitReference(raw)) {
    say(`[agent-coding-kit] 检测到 ${rel} 已手动接入 ${PKG_NAME}（无标记段）——为避免重复注册，本次跳过插码`)
    say(MANUAL_GUIDE_A)
    return false
  }

  // import 段插入
  const importAt = findImportInsertIndex(lines)
  lines.splice(importAt, 0, '', ...buildImportBlock())

  // app.use 段插入（锚点安全检查）
  const useAt = findUseAnchor(lines)
  if (useAt === -1) {
    // 回滚 import 段插入，打印手动指引——绝不强插到不安全位置
    const rolled = stripUiMarked(lines).lines
    writeFileSync(entryPath, rolled.join('\n'), 'utf8')
    say(`[agent-coding-kit] ${rel} 中未找到安全的 createApp → mount 锚点（如单行链式挂载/多入口），不做自动插入，请手动接入：`)
    say(MANUAL_GUIDE_A)
    return false
  }
  lines.splice(useAt, 0, '', ...buildUseBlock(rootDir))

  writeFileSync(entryPath, lines.join('\n'), 'utf8')
  say(`[agent-coding-kit] 已接入 ${rel}（方式 A · 全量根入口，仅新增 SENRO-KIT:UI 标记段，原代码未改动）`)
  return true
}

// ---------------------------------------------------------------------------
// 方式 A · 全量根入口 —— Nuxt
// ---------------------------------------------------------------------------

const NUXT_PLUGIN_BODY = (rootDir) => [
  UI_MARK_BEGIN,
  `import codingUI from '${PKG_NAME}/coding-ui'`,
  `import '${PKG_NAME}/styles'`,
  ``,
  `// 方式 A · 全量根入口：组件注册 + ui-variables 五件套样式 + 外观初始化（defineNuxtPlugin 为 Nuxt 自动导入，无需显式 import）`,
  `export default defineNuxtPlugin((nuxtApp) => {`,
  `  nuxtApp.vueApp.use(codingUI, { appearanceStorageKey: '${storageKeyFor(rootDir)}' })`,
  `})`,
  UI_MARK_END,
  ``,
].join('\n')

/** nuxt.config 的 css 数组追加 'agent-coding-kit/styles'（已存在则跳过；无法安全解析时返回 false 打印手动指引） */
function patchNuxtCssArray(configPath, say) {
  const raw = readFileSync(configPath, 'utf8')
  if (raw.includes(`${PKG_NAME}/styles`)) {
    say('[agent-coding-kit] nuxt.config 的 css 数组已含聚合样式，跳过')
    return true
  }
  let updated
  if (/css\s*:\s*\[\s*\]/.test(raw)) {
    updated = raw.replace(/css\s*:\s*\[\s*\]/, `css: ['${PKG_NAME}/styles']`)
  } else if (/css\s*:\s*\[/.test(raw)) {
    updated = raw.replace(/css\s*:\s*\[/, `css: [\n    '${PKG_NAME}/styles',`)
  } else {
    say('[agent-coding-kit] 未在 nuxt.config 中找到 css 数组（可能为函数式定义），请手动在 css 数组加入：')
    say(`  '${PKG_NAME}/styles'`)
    return false
  }
  writeFileSync(configPath, updated, 'utf8')
  say(`[agent-coding-kit] nuxt.config css 数组已追加 '${PKG_NAME}/styles'（仅新增一项，其余配置未改动）`)
  return true
}

export function integrateNuxtModeA(rootDir, configPath, say) {
  const pluginsDir = findFirstExisting(rootDir, ['plugins', 'plugin']) || resolve(rootDir, 'plugins')
  const preferred = resolve(pluginsDir, 'coding-ui.client.ts')
  const alternate = resolve(pluginsDir, 'coding-kit.client.ts')

  let target
  if (existsSync(preferred)) {
    const raw = readFileSync(preferred, 'utf8')
    if (raw.includes(UI_MARK_BEGIN)) {
      // 工具生成过 → 整文件重刷（本文件即工具管辖产物）
      writeFileSync(preferred, NUXT_PLUGIN_BODY(rootDir), 'utf8')
      say(`[agent-coding-kit] 已刷新 ${relPath(preferred, rootDir)}（方式 A）`)
    } else if (existsSync(alternate)) {
      say('[agent-coding-kit] plugins 下 coding-ui.client.ts 与 coding-kit.client.ts 均存在且非工具生成，请人工确认插件归属：')
      say(MANUAL_GUIDE_A)
      return false
    } else {
      // 已有同名插件但非工具生成 → 不动它，落备选文件名
      mkdirSync(pluginsDir, { recursive: true })
      writeFileSync(alternate, NUXT_PLUGIN_BODY(rootDir), 'utf8')
      say(`[agent-coding-kit] 检测到已有 coding-ui.client.ts（非工具生成）——已创建 coding-kit.client.ts 承接自动接入，原文件未改动`)
      target = alternate
    }
  } else {
    mkdirSync(pluginsDir, { recursive: true })
    writeFileSync(preferred, NUXT_PLUGIN_BODY(rootDir), 'utf8')
    say(`[agent-coding-kit] 已创建 ${relPath(preferred, rootDir)}（方式 A · 全量根入口插件）`)
    target = preferred
  }

  patchNuxtCssArray(configPath, say)
  return Boolean(target)
}

// ---------------------------------------------------------------------------
// 方式 B · 按需编排 —— 生成 .example 参考模板（不参与构建，绝非可执行接入）
// ---------------------------------------------------------------------------

export function integrateModeB(rootDir, framework, say) {
  const examplePath = resolve(rootDir, 'coding-ui.setup.example.ts')
  if (existsSync(examplePath)) {
    say('[agent-coding-kit] coding-ui.setup.example.ts 已存在，跳过（方式 B 参考模板不覆盖）')
  } else {
    writeFileSync(examplePath, MODE_B_EXAMPLE(PKG_NAME, storageKeyFor(rootDir)), 'utf8')
    say('[agent-coding-kit] 已生成 coding-ui.setup.example.ts（方式 B · 按需编排参考模板，不参与构建）')
  }
  if (framework.type === 'nuxt') {
    say('[agent-coding-kit] Nuxt 提示：将重命名后的接入文件放入 plugins/（*.client.ts），并在 nuxt.config css 数组手动加入五件套（见模板注释）')
  } else {
    say('[agent-coding-kit] Vue 提示：重命名/复制模板到实际接入位置，在入口 import 并 app.use 按需注册')
  }
  return true
}
