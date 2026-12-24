/**
 * 业务说明：LargeModel 族宿主能力垫片（~/* 路径 → 包内兜底桩）
 * - 权威清单不硬编码：init 时扫描包内 dist（回退 coding-ui 源码）的全部 `~/xxx` 导入，
 *   按末段名映射 apps/src/shims-host/<末段>.ts（存在才收录），随组件演进自动更新；
 * - vite.config / nuxt.config 落 SENRO-KIT:SHIM 标记段（幂等可重跑），锚点不安全时降级手动指引，绝不强插；
 * - alias 一律指向真实磁盘路径 node_modules/<pkg>/apps/src/shims-host/<name>
 *   （exports 别名路径 `agent-coding-kit/shims-host/*` 经 Vite alias 替换后因无扩展名解析失败，不可用）。
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { PKG_NAME } from './constants.mjs'
import { findFirstExisting } from './utils.mjs'

export const SHIM_MARK_BEGIN = '// SENRO-KIT:SHIM:BEGIN（agent-coding-kit 宿主能力垫片，请勿手改；重跑 npx agent-coding-kit init 刷新）'
export const SHIM_MARK_END = '// SENRO-KIT:SHIM:END'
export const SHIM_RESOLVE_HELPER = '__senroShimResolve'

const VITE_CONFIG_CANDIDATES = ['vite.config.ts', 'vite.config.js', 'vite.config.mts', 'vite.config.mjs']
const NUXT_CONFIG_CANDIDATES = ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs']
const HELPER_IMPORT = `import { resolve as ${SHIM_RESOLVE_HELPER} } from 'node:path'`

// ---------------------------------------------------------------------------
// 权威清单：扫描包内组件的全部 ~/* 导入
// ---------------------------------------------------------------------------

function walkFiles(dir, exts, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) {
      walkFiles(p, exts, out)
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(p)
    }
  }
  return out
}

/** 扫描包内 dist（回退 coding-ui）的全部 ~/* 导入 → { importPath, shimModule }[]（shimModule 为 alias replacement 内路径） */
export function collectHostShims(pkgRoot) {
  const scanRoot = existsSync(join(pkgRoot, 'dist')) ? join(pkgRoot, 'dist') : join(pkgRoot, 'coding-ui')
  const shimsDir = join(pkgRoot, 'apps', 'src', 'shims-host')
  if (!existsSync(scanRoot) || !existsSync(shimsDir)) return []

  const found = new Set()
  for (const file of walkFiles(scanRoot, ['.js', '.vue', '.ts'])) {
    for (const m of readFileSync(file, 'utf8').matchAll(/~\/[A-Za-z0-9/_-]+/g)) found.add(m[0])
  }
  const result = []
  for (const importPath of [...found].sort()) {
    const name = importPath.split('/').pop()
    if (existsSync(join(shimsDir, `${name}.ts`))) {
      result.push({ importPath, shimModule: `node_modules/${PKG_NAME}/apps/src/shims-host/${name}` })
    }
  }
  return result
}

// ---------------------------------------------------------------------------
// alias 条目生成（数组 / 对象两种形态）
// ---------------------------------------------------------------------------

function aliasEntryArray({ importPath, shimModule }, indent) {
  return `${' '.repeat(indent)}{ find: '${importPath}', replacement: ${SHIM_RESOLVE_HELPER}('${shimModule}') },`
}

function aliasEntryObject({ importPath, shimModule }, indent) {
  return `${' '.repeat(indent)}'${importPath}': ${SHIM_RESOLVE_HELPER}('${shimModule}'),`
}

function manualGuide(shims) {
  return shims.map((s) => `  ${aliasEntryArray(s, 2).trim()}`).join('\n')
}

// ---------------------------------------------------------------------------
// 配置文件改写（标记段幂等 + 锚点安全）
// ---------------------------------------------------------------------------

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function stripMarked(raw) {
  const re = new RegExp(`${escapeRe(SHIM_MARK_BEGIN)}[\\s\\S]*?${escapeRe(SHIM_MARK_END)}\\n?`, 'g')
  const broken = raw.includes(SHIM_MARK_BEGIN) && !raw.includes(SHIM_MARK_END)
  return { text: broken ? null : raw.replace(re, ''), found: raw.includes(SHIM_MARK_BEGIN) }
}

const FRESH_VITE_CONFIG = (entries) => `import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
${SHIM_MARK_BEGIN}
${HELPER_IMPORT}
${SHIM_MARK_END}

export default defineConfig({
  plugins: [vue()],
  envPrefix: ['VITE_', 'TAURI_'],
  resolve: {
    alias: [
${SHIM_MARK_BEGIN}
${entries}
${SHIM_MARK_END}
    ],
  },
})
`

/** 在配置文本中插入 helper import + alias 条目（均包 SENRO-KIT:SHIM 标记段以幂等；锚点安全，失败返回 { ok:false } 不落盘） */
function insertEntries(text, isNuxt, shims) {
  const arrMatch = /alias\s*:\s*\[/.exec(text)
  const objMatch = /alias\s*:\s*\{/.exec(text)
  const pluginsMatch = /plugins\s*:\s*\[[\s\S]*?\]/.exec(text)

  const marked = (lines) => [SHIM_MARK_BEGIN, ...lines, SHIM_MARK_END].join('\n')
  const helperMarked = marked([HELPER_IMPORT])

  let out
  if (arrMatch) {
    out = text.replace(arrMatch[0], `${arrMatch[0]}\n${marked(shims.map((s) => aliasEntryArray(s, 6)))}`)
  } else if (objMatch) {
    out = text.replace(objMatch[0], `${objMatch[0]}\n${marked(shims.map((s) => aliasEntryObject(s, 4)))}`)
  } else if (pluginsMatch) {
    const block = isNuxt
      ? `\n  alias: {\n${marked(shims.map((s) => aliasEntryObject(s, 4)))}\n  },`
      : `\n  resolve: {\n    alias: [\n${marked(shims.map((s) => aliasEntryArray(s, 6)))}\n    ],\n  },`
    out = text.replace(pluginsMatch[0], `${pluginsMatch[0]},${block}`)
  } else {
    return { ok: false }
  }

  // helper import 落首个 import 行之前；无 import 则文件最前
  const lines = out.split('\n')
  const idx = lines.findIndex((l) => /^import[\s{*]/.test(l))
  lines.splice(idx === -1 ? 0 : idx, 0, helperMarked)
  return { ok: true, text: lines.join('\n') }
}

function patchConfig(configPath, isNuxt, shims, rootDir, say) {
  const rel = configPath.replace(rootDir, '').replace(/^[\\/]/, '')
  const raw = readFileSync(configPath, 'utf8')
  const stripped = stripMarked(raw)
  if (stripped.text === null) {
    console.error(`[agent-coding-kit] ${rel} 存在 SENRO-KIT:SHIM:BEGIN 标记但缺少 END 标记，请人工检查该文件`)
    process.exitCode = 1
    return false
  }

  const inserted = insertEntries(stripped.text, isNuxt, shims)
  if (!inserted.ok) {
    say(`[agent-coding-kit] ${rel} 中未找到安全的 resolve.alias 锚点，请手动加入（原文件未改动）：`)
    say(manualGuide(shims))
    return false
  }
  writeFileSync(configPath, inserted.text, 'utf8')
  say(`[agent-coding-kit] 已${stripped.found ? '刷新' : '在'} ${rel} 落宿主垫片（${shims.length} 条 alias，SENRO-KIT:SHIM 标记段，标记段外代码未改动）`)
  return true
}

// ---------------------------------------------------------------------------
// 总装入口
// ---------------------------------------------------------------------------

/** vite / nuxt 配置落宿主垫片（幂等；全新 Vue 仓无配置时创建标准 vite.config.ts） */
export function applyHostShims(rootDir, pkgRoot, say) {
  const shims = collectHostShims(pkgRoot)
  if (shims.length === 0) return true
  say(`[agent-coding-kit] 检测到 ${shims.length} 个 LargeModel 族宿主能力路径（~/*），自动垫片到包内兜底桩`)

  const nuxtConfig = findFirstExisting(rootDir, NUXT_CONFIG_CANDIDATES)
  const viteConfig = findFirstExisting(rootDir, VITE_CONFIG_CANDIDATES)
  if (nuxtConfig) return patchConfig(nuxtConfig, true, shims, rootDir, say)
  if (viteConfig) return patchConfig(viteConfig, false, shims, rootDir, say)

  // 无任何构建配置：已有 src/main.ts（全新仓刚由接入层创建）→ 创建标准 vite.config.ts；否则手动指引
  if (existsSync(join(rootDir, 'src', 'main.ts'))) {
    const entries = shims.map((s) => aliasEntryArray(s, 6)).join('\n')
    writeFileSync(resolve(rootDir, 'vite.config.ts'), FRESH_VITE_CONFIG(entries), 'utf8')
    say('[agent-coding-kit] 已创建 vite.config.ts（含宿主垫片标记段）')
    return true
  }
  say('[agent-coding-kit] 未找到 vite.config / nuxt.config，请手动在构建配置 resolve.alias 加入：')
  say(manualGuide(shims))
  return false
}
