/**
 * 业务说明：形态检测层（单一事实源：接入状态一律从代码现状推导，不落状态文件）
 * - 包安装根解析 / peer 依赖检查 / 框架识别（Nuxt / Vue3）/ 入口候选 / UI 接入状态
 */
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, resolve } from 'node:path'
import { PKG_NAME, UI_MARK_BEGIN } from './constants.mjs'
import { findFirstExisting, hasKitReference, readJson } from './utils.mjs'

/** 解析包安装根（本包内的 AGENTS.md 所在目录） */
export function resolvePkgRoot() {
  try {
    const require = createRequire(resolve(process.cwd(), 'package.json'))
    return dirname(require.resolve(`${PKG_NAME}/package.json`))
  } catch {
    return null
  }
}

/** 检测 vue / sass 是否可用（peer 依赖由消费方自备；fromDir 显式指定解析基准目录） */
export function checkPeer(name, fromDir = process.cwd()) {
  try {
    createRequire(resolve(fromDir, 'package.json')).resolve(name)
    return true
  } catch {
    return false
  }
}

export function detectFramework(rootDir) {
  const nuxtConfig = findFirstExisting(rootDir, ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs'])
  if (nuxtConfig) return { type: 'nuxt', configPath: nuxtConfig }
  const pkg = readJson(resolve(rootDir, 'package.json'))
  const hasVue = Boolean(pkg?.dependencies?.vue || pkg?.devDependencies?.vue || checkPeer('vue', rootDir))
  if (hasVue) return { type: 'vue', configPath: null }
  return { type: null, configPath: null }
}

export const VUE_ENTRY_CANDIDATES = ['src/main.ts', 'src/main.js', 'src/index.ts', 'main.ts', 'main.js', 'index.ts']

export function findVueEntry(rootDir) {
  return findFirstExisting(rootDir, VUE_ENTRY_CANDIDATES)
}

export function storageKeyFor(rootDir) {
  return `senro:${basename(rootDir)}:appearance-mode`
}

/** UI 接入状态从代码推导（单一事实源）：vue 入口 / nuxt 插件的标记段或包引用 */
export function detectUiState(rootDir) {
  const framework = detectFramework(rootDir)
  if (framework.type === 'vue') {
    const entry = findVueEntry(rootDir)
    if (!entry) return { framework, integrated: false, where: null }
    const code = readFileSync(entry, 'utf8')
    return { framework, integrated: code.includes(UI_MARK_BEGIN) || hasKitReference(code), where: entry }
  }
  if (framework.type === 'nuxt') {
    const pluginsDir = findFirstExisting(rootDir, ['plugins', 'plugin'])
    if (!pluginsDir) return { framework, integrated: false, where: null }
    const candidates = [resolve(pluginsDir, 'coding-ui.client.ts'), resolve(pluginsDir, 'coding-kit.client.ts')]
    for (const p of candidates) {
      if (existsSync(p) && readFileSync(p, 'utf8').includes(UI_MARK_BEGIN)) {
        return { framework, integrated: true, where: p }
      }
    }
    return { framework, integrated: false, where: null }
  }
  return { framework, integrated: false, where: null }
}
